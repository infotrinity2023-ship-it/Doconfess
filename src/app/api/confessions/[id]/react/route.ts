import { setReaction } from "@/lib/queries";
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

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginWrite(request);
    const { id } = await context.params;
    const deviceId = requireDeviceId(request);
    const ipHash = hashIp(clientIp(request));
    await assertRateLimit("reaction", deviceId, ipHash);
    const body = (await request.json()) as { emoji?: string | null };
    const card = await setReaction(id, deviceId, body.emoji ?? null);
    await recordRateEvent("reaction", deviceId, ipHash);
    return json(card);
  } catch (error) {
    return errorResponse(error);
  }
}
