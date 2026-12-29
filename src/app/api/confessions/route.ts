import { createConfession } from "@/lib/queries";
import { assertRateLimit, RateLimitError, recordRateEvent } from "@/lib/rate-limit";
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
    await assertRateLimit("post", deviceId, ipHash);
    const body = (await request.json()) as {
      body?: string;
      title?: string | null;
      intent?: string | null;
      category?: string | null;
      countryCode?: string | null;
      stickerId?: string | null;
    };
    const card = await createConfession({
      deviceId,
      body: body.body ?? "",
      title: body.title,
      intent: body.intent,
      category: body.category,
      countryCode: body.countryCode,
      stickerId: body.stickerId,
    });
    await recordRateEvent("post", deviceId, ipHash);
    return json(card, 201);
  } catch (error) {
    if (error instanceof RateLimitError) return errorResponse(error);
    return errorResponse(error);
  }
}
