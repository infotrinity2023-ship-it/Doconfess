import { courtHome, listCases } from "@/lib/kalesh";
import { errorResponse, json, readDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const deviceId = readDeviceId(request);
    const url = new URL(request.url);
    if (url.searchParams.get("home") === "1") return json(await courtHome(deviceId));
    return json({ items: await listCases(deviceId) });
  } catch (error) {
    return errorResponse(error);
  }
}
