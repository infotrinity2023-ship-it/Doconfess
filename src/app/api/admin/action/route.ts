import { adminAct, requireAdmin } from "@/lib/admin";
import { assertSameOriginWrite, errorResponse, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    requireAdmin(request);
    const body = (await request.json()) as {
      action?: "restore" | "delete" | "pin" | "unpin";
      targetType?: "confession" | "comment";
      targetId?: string;
    };
    if (!body.action || !body.targetType || !body.targetId) {
      return json({ error: "Missing fields" }, 400);
    }
    await adminAct(body.action, body.targetType, body.targetId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
