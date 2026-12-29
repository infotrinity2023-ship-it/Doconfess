import { reportTarget } from "@/lib/queries";
import { assertRateLimit, recordRateEvent } from "@/lib/rate-limit";
import {
  assertSameOriginWrite,
  clientIp,
  errorResponse,
  hashIp,
  json,
  requireDeviceId,
} from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    const deviceId = requireDeviceId(request);
    const ipHash = hashIp(clientIp(request));
    await assertRateLimit("report", deviceId, ipHash);
    const body = (await request.json()) as {
      targetType?: "confession" | "comment";
      targetId?: string;
      reason?: string;
    };
    if (body.targetType !== "confession" && body.targetType !== "comment") {
      return json({ error: "Invalid target" }, 400);
    }
    if (!body.targetId) return json({ error: "Missing target" }, 400);
    const result = await reportTarget({
      targetType: body.targetType,
      targetId: body.targetId,
      deviceId,
      reason: body.reason ?? "",
    });
    await recordRateEvent("report", deviceId, ipHash);
    return json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
