import { getCase, listCaseComments } from "@/lib/kalesh";
import { errorResponse, json, readDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const card = await getCase(id, readDeviceId(request));
    if (!card) return json({ error: "Not found" }, 404);
    return json({ case: card, comments: await listCaseComments(id) });
  } catch (error) {
    return errorResponse(error);
  }
}
