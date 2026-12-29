import { startModerationSweep } from "@/lib/moderation-sweep";
import { boardPulse } from "@/lib/queries";
import { errorResponse, json, readDeviceId } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    startModerationSweep();
    return json(await boardPulse(readDeviceId(request)));
  } catch (error) {
    return errorResponse(error);
  }
}
