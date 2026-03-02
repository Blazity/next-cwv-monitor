import { createAgent } from "@/app/server/lib/agent/agent";
import { getAuthorizedSession, hasPermission, UnauthorizedError } from "@/lib/auth-utils";
import { createAgentUIStreamResponse, UIMessage } from "ai";
import type { NextRequest } from "next/server";

export async function POST(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  try {
    const session = await getAuthorizedSession();
    const canRead = await hasPermission({ project: ["get"] }, session.user.id);

    if (!canRead) {
      return Response.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    const { projectId } = await params;
    const { messages }: { messages: UIMessage[] } = await req.json();

    const agent = createAgent(projectId);

    return createAgentUIStreamResponse({
      agent,
      uiMessages: messages,
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const errorMessage = error instanceof Error ? error.message : String(error);
    return Response.json({ ok: false, error: errorMessage }, { status: 500 });
  }
}
