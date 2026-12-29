import { deleteConfession, getConfession } from "@/lib/queries";
import {
  assertSameOriginWrite,
  errorResponse,
  json,
  readDeviceId,
  requireDeviceId,
} from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const card = await getConfession(id, readDeviceId(request));
    if (!card) return json({ error: "Not found" }, 404);
    return json(card);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginWrite(request);
    const { id } = await context.params;
    await deleteConfession(id, requireDeviceId(request));
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
