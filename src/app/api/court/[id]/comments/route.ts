import { addCaseComment } from "@/lib/kalesh";
import { assertSameOriginWrite, clientIp, errorResponse, hashIp, json, requireDeviceId } from "@/lib/http";
import { assertRateLimit, recordRateEvent } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginWrite(request);
    const deviceId = requireDeviceId(request);
    const ipHash = hashIp(clientIp(request));
    await assertRateLimit("comment", deviceId, ipHash);
    const { id } = await params;
    const body = (await request.json()) as { body?: string };
    const comments = await addCaseComment(id, deviceId, body.body ?? "");
    await recordRateEvent("comment", deviceId, ipHash);
    return json({ items: comments });
  } catch (error) {
    return errorResponse(error);
  }
}
