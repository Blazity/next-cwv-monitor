import { NotificationConfig, NotificationPayload } from "@/app/server/domain/notifications/types";
import { logger } from "@/app/server/lib/logger";
import { env } from "@/env";
import type { AnyBlock } from "@slack/types";
import type { IAdaptiveCard } from "adaptivecards";

export type DeliveryResult = {
  slack?: { success: boolean; error?: string };
  teams?: { success: boolean; error?: string };
};

export class NotificationDispatcher {
  constructor(private config: NotificationConfig) {}

  async send(notification: NotificationPayload): Promise<DeliveryResult> {
    const { slackWebhookUrl, teamsWebhookUrl } = this.config;
    const result: DeliveryResult = {};

    if (!slackWebhookUrl && !teamsWebhookUrl) {
      logger.warn("No notification webhooks configured. Skipping.");
      return result;
    }

    const tasks: { name: keyof DeliveryResult; promise: Promise<void> }[] = [];

    if (slackWebhookUrl) {
      tasks.push({ name: "slack", promise: this.sendToSlack(slackWebhookUrl, notification) });
    }

    if (teamsWebhookUrl) {
      tasks.push({ name: "teams", promise: this.sendToTeams(teamsWebhookUrl, notification) });
    }

    const settlements = await Promise.allSettled(tasks.map(t => t.promise));

    for (const [index, settlement] of settlements.entries()) {
      const taskName = tasks[index].name;
      result[taskName] = settlement.status === "fulfilled" ? { success: true } : { 
          success: false, 
          error: settlement.reason instanceof Error ? settlement.reason.message : String(settlement.reason) 
        };
    }

    return result;
  }

  private async sendToSlack(url: string, payload: NotificationPayload): Promise<void> {
    const blocks: AnyBlock[] = [
      {
        type: "section",
        text: { type: "mrkdwn", text: `*${payload.title}*\n${payload.text}` }
      }
    ];

    if (payload.fields && payload.fields.length > 0) {
      blocks.push({
        type: "section",
        fields: payload.fields.slice(0, 10).map(f => ({
          type: "mrkdwn",
          text: `*${f.title}*\n${f.value}`
        }))
      });
    }

    if (payload.actions && payload.actions.length > 0) {
      blocks.push({
        type: "actions",
        elements: payload.actions.map(action => ({
          type: "button",
          text: { type: "plain_text", text: action.text },
          url: action.url,
          style: "primary"
        }))
      });
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ blocks }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      const err = `Slack API returned ${response.status}`;
      logger.error(err);
      throw new Error(err);
    }
    
    logger.info("Sent Slack notification");
  }

  private async sendToTeams(url: string, payload: NotificationPayload): Promise<void> {
    const adaptiveCard: IAdaptiveCard = {
      type: "AdaptiveCard",
      version: "1.5",
      body: [
        { type: "TextBlock", text: payload.title, weight: "bolder", size: "medium" },
        { type: "TextBlock", text: payload.text, wrap: true },
        {
          type: "FactSet",
          facts: payload.fields?.map(f => ({ title: f.title, value: f.value })) || []
        }
      ],
      actions: payload.actions?.map((action, index) => ({
        id: `action-${index}`,
        type: "Action.OpenUrl",
        title: action.text,
        url: action.url
      })) || []
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: "message",
        attachments: [{
          contentType: "application/vnd.microsoft.card.adaptive",
          content: adaptiveCard
        }]
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      const err = `Teams API returned ${response.status}`;
      logger.error(err);
      throw new Error(err);
    }

    logger.info("Sent Teams notification");
  }
}

export const createNotificationDispatcher = (config: NotificationConfig) => new NotificationDispatcher(config);

export const dispatcher = new NotificationDispatcher({
  slackWebhookUrl: env.SLACK_WEBHOOK_URL,
  teamsWebhookUrl: env.TEAMS_WEBHOOK_URL,
});