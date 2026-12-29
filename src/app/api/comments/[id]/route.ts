import { deleteComment } from "@/lib/queries";
import { assertSameOriginWrite, errorResponse, json, requireDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOriginWrite(request);
    const { id } = await context.params;
    await deleteComment(id, requireDeviceId(request));
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
