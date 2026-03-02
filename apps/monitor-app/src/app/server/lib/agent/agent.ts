import { env } from "@/env";
import { stepCountIs, ToolLoopAgent } from "ai";
import { executeSql } from "@/app/server/lib/agent/tools/execute-sql";
import { buildSystemPrompt } from "@/app/server/lib/agent/utils/system-prompt";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { loadSchemaCatalog } from "@/app/server/lib/agent/utils/schema-catolog";

const getModel = () => {
  const provider = env.AI_PROVIDER;
  const apiKey = env.AI_API_KEY;
  const model = env.AI_MODEL;

  if (!provider || !apiKey || !model) {
    throw new Error("AI_PROVIDER, AI_API_KEY, and AI_MODEL must be set to use the agent");
  }

  switch (provider) {
    case "anthropic": {
      const anthropic = createAnthropic({ apiKey });
      return anthropic(model);
    }
    case "google": {
      const google = createGoogleGenerativeAI({ apiKey });
      return google(model);
    }
    case "openai": {
      const openai = createOpenAI({ apiKey });
      return openai(model);
    }
    default: {
      throw new Error(`Provider not supported: ${provider}`);
    }
  }
};

export async function createAgent(projectId: string) {
  const catalog = await loadSchemaCatalog();
  return new ToolLoopAgent({
    model: getModel(),
    instructions: buildSystemPrompt(projectId, catalog),
    tools: {
      executeClickHouse: executeSql,
    },
    stopWhen: [stepCountIs(15)],
  });
}
