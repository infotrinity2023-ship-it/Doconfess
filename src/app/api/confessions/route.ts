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
      postType?: string | null;
      gossipTopic?: string | null;
      poll?: boolean;
      pollOptions?: unknown;
      pollQuestion?: string | null;
      pollDuration?: string | null;
    };
    const card = await createConfession({
      deviceId,
      body: body.body ?? "",
      title: body.title,
      intent: body.intent,
      category: body.category,
      countryCode: body.countryCode,
      stickerId: body.stickerId,
      postType: body.postType,
      gossipTopic: body.gossipTopic,
      poll: body.poll,
      pollOptions: body.pollOptions,
      pollQuestion: body.pollQuestion,
      pollDuration: body.pollDuration,
    });
    await recordRateEvent("post", deviceId, ipHash);
    return json(card, 201);
  } catch (error) {
    if (error instanceof RateLimitError) return errorResponse(error);
    return errorResponse(error);
  }
}
