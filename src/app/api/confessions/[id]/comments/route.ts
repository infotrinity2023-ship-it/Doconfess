import { createComment, listComments } from "@/lib/queries";
import { assertRateLimit, recordRateEvent } from "@/lib/rate-limit";
import {
  assertSameOriginWrite,
  clientIp,
  errorResponse,
  hashIp,
  json,
  readDeviceId,
  requireDeviceId,
} from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    return json({ items: await listComments(id, readDeviceId(request)) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginWrite(request);
    const { id } = await context.params;
    const deviceId = requireDeviceId(request);
    const ipHash = hashIp(clientIp(request));
    await assertRateLimit("comment", deviceId, ipHash);
    const body = (await request.json()) as { body?: string; parentId?: string | null; stickerId?: string | null };
    const comment = await createComment({
      confessionId: id,
      deviceId,
      body: body.body ?? "",
      parentId: body.parentId,
      stickerId: body.stickerId,
    });
    await recordRateEvent("comment", deviceId, ipHash);
    return json(comment, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
