import { addPartyB, inviteCase } from "@/lib/kalesh";
import { assertSameOriginWrite, errorResponse, json, requireDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const row = await inviteCase(token);
    if (!row) return json({ error: "Not found" }, 404);
    return json(row);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    assertSameOriginWrite(request);
    const deviceId = requireDeviceId(request);
    const { token } = await params;
    const body = (await request.json()) as { partyB?: string };
    return json(await addPartyB(token, deviceId, body.partyB ?? ""));
  } catch (error) {
    return errorResponse(error);
  }
}
