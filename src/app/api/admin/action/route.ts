import { adminAct, requireAdmin } from "@/lib/admin";
import { adminCaseAct } from "@/lib/kalesh";
import { assertSameOriginWrite, errorResponse, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    requireAdmin(request);
    const body = (await request.json()) as {
      action?: "restore" | "delete" | "pin" | "unpin" | "approve" | "reject";
      targetType?: "confession" | "comment" | "case";
      targetId?: string;
    };
    if (!body.action || !body.targetType || !body.targetId) {
      return json({ error: "Missing fields" }, 400);
    }
    if (body.targetType === "case") {
      if (body.action !== "approve" && body.action !== "reject") {
        return json({ error: "Missing fields" }, 400);
      }
      await adminCaseAct(body.action, body.targetId);
      return json({ ok: true });
    }
    if (body.action === "approve" || body.action === "reject" || (body.targetType !== "confession" && body.targetType !== "comment")) {
      return json({ error: "Missing fields" }, 400);
    }
    await adminAct(body.action, body.targetType, body.targetId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
