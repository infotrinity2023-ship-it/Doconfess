import { proposeFromPost } from "@/lib/kalesh";
import { assertSameOriginWrite, clientIp, errorResponse, hashIp, json, requireDeviceId } from "@/lib/http";
import { assertRateLimit, recordRateEvent } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    const deviceId = requireDeviceId(request);
    const ipHash = hashIp(clientIp(request));
    await assertRateLimit("case", deviceId, ipHash);
    const body = (await request.json()) as { confessionId?: string };
    const created = await proposeFromPost(body.confessionId ?? "", deviceId);
    await recordRateEvent("case", deviceId, ipHash);
    return json(created);
  } catch (error) {
    return errorResponse(error);
  }
}
