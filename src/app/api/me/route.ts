import { aliasFor } from "@/lib/alias";
import { ensureDevice } from "@/lib/device";
import { errorResponse, json, requireDeviceId } from "@/lib/http";
import { listMine } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const deviceId = requireDeviceId(request);
    const device = await ensureDevice(deviceId);
    const mine = await listMine(deviceId);
    return json({ alias: device.alias || aliasFor(deviceId), ...mine });
  } catch (error) {
    return errorResponse(error);
  }
}
