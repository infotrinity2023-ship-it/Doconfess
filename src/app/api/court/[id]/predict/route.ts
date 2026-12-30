import { castPrediction } from "@/lib/kalesh";
import { assertSameOriginWrite, clientIp, errorResponse, hashIp, json, requireDeviceId } from "@/lib/http";
import { assertRateLimit, recordRateEvent } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginWrite(request);
    const deviceId = requireDeviceId(request);
    const ipHash = hashIp(clientIp(request));
    await assertRateLimit("vote", deviceId, ipHash);
    const { id } = await params;
    const body = (await request.json()) as { choice?: string };
    const card = await castPrediction(id, deviceId, body.choice ?? "");
    await recordRateEvent("vote", deviceId, ipHash);
    return json(card);
  } catch (error) {
    return errorResponse(error);
  }
}
