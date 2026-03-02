import { getProjectById } from "@/app/server/lib/clickhouse/repositories/projects-repository";
import { insertProcessedAnomaly, tryClaimAnomaly } from "@/app/server/lib/clickhouse/repositories/processed-anomalies-repository";
import { logger } from "@/app/server/lib/logger";
import type { NotificationPayload } from "@/app/server/domain/notifications/types";
import { dispatcher } from "@/app/server/domain/notifications/dispatcher";
import { getUnprocessedAnomalies } from "@/app/server/lib/clickhouse/repositories/anomalies-repository";
import { aiBridge } from "@/app/server/domain/ai-bridge/service";
import type { AnomalyRow } from "@/app/server/lib/clickhouse/schema";
import { env } from "@/env";

const NOTIFICATION_CONCURRENCY_LIMIT = 5;
const NOTIFICATION_BATCH_DELAY_MS = 2000;
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
export class NotificationsService {
  async notifyNewAnomalies(): Promise<void> {
    if (!env.SLACK_WEBHOOK_URL && !env.TEAMS_WEBHOOK_URL) {
      return;
    }
    
    const anomalies = await getUnprocessedAnomalies();
    
    if (anomalies.length === 0) {
      return;
    }

    logger.info(
      { count: anomalies.length, limit: NOTIFICATION_CONCURRENCY_LIMIT }, 
      "New anomalies found. Notifying in batches."
    );
    
    for (let i = 0; i < anomalies.length; i += NOTIFICATION_CONCURRENCY_LIMIT) {
      const batch = anomalies.slice(i, i + NOTIFICATION_CONCURRENCY_LIMIT);
      
      logger.debug({ 
        batchSize: batch.length, 
        progress: `${i + batch.length}/${anomalies.length}` 
      }, "Processing notification batch");

      const promises = batch.map(anomaly => this.processAndNotify(anomaly));
      await Promise.allSettled(promises);

      if (i + NOTIFICATION_CONCURRENCY_LIMIT < anomalies.length) {
        logger.debug(`Waiting ${NOTIFICATION_BATCH_DELAY_MS}ms before next batch...`);
        await sleep(NOTIFICATION_BATCH_DELAY_MS);
      }
    }

    logger.info("Finished processing all anomaly notifications.");
  }

  private async processAndNotify(anomaly: AnomalyRow): Promise<void> {
    const { anomaly_id, project_id, metric_name, route, device_type, z_score } = anomaly;
    
    try {
      const success = await tryClaimAnomaly({
        anomaly_id,
        project_id,
        metric_name: anomaly.metric_name,
        route: anomaly.route,
        device_type: anomaly.device_type,
        last_z_score: z_score
      });
  
      if (!success) return;

      const project = await getProjectById(project_id);
      if (!project) {
        logger.warn({ project_id, anomaly_id }, "Project not found. Cannot notify.");
        return;
      }

      const aiSummary = await aiBridge.getSummary(anomaly);
      const investigationUrl = await aiBridge.getInvestigationLink({ ...anomaly, project });

      const notification: NotificationPayload = {
        title: `Anomaly Detected: ${metric_name} on ${route}`,
        text: `Project: ${project.name}\nDevice: ${device_type}\n\n${aiSummary}`,
        fields: [
          { title: 'Route', value: route, short: true },
          { title: 'Metric', value: metric_name, short: true },
          { title: 'Current Avg (Raw)', value: anomaly.current_avg_raw.toFixed(2), short: true },
          { title: 'Baseline Avg (Raw)', value: anomaly.baseline_avg_raw.toFixed(2), short: true },
          { title: 'Z-Score', value: z_score.toFixed(2), short: true },
          { title: 'Samples', value: `Current: ${anomaly.sample_size}, Base: ${anomaly.baseline_n}`, short: false },
        ],
        actions: [
          {
            type: 'button',
            text: 'Investigate',
            url: investigationUrl,
            kind: 'investigate'
          },
          {
            type: 'button',
            text: 'Chat with AI',
            url: `${investigationUrl}&chat=true`,
            kind: 'chat'
          }
        ],
        metadata: {
          anomalyId: anomaly_id,
          projectId: project_id,
          metricName: metric_name
        }
      };

      const deliveryResult = await dispatcher.send(notification);
      
      const successChannels = Object.entries(deliveryResult)
        .filter(([_, res]) => res.success)
        .map(([name]) => name);

      const isAnySuccess = successChannels.length > 0;
      if (isAnySuccess) {
        logger.info({ anomaly_id, successChannels }, "Notification sent successfully.");
        
        await insertProcessedAnomaly({
          anomaly_id,
          project_id,
          metric_name,
          route,
          device_type,
          last_z_score: z_score,
          status: 'notified', 
        });
      } else {
        logger.error(
          { anomaly_id, deliveryResult }, 
          "All notification channels failed."
        );
      }

    } catch (error) {
      logger.error({ err: error, anomaly_id }, "Failed to process and notify for anomaly.");
    }
  }
}

export const notificationsService = new NotificationsService();

export const notifyNewAnomalies = () => notificationsService.notifyNewAnomalies();