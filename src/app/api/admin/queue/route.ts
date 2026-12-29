import { adminEnabled, listModerationQueue, requireAdmin } from "@/lib/admin";
import { errorResponse, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    if (!adminEnabled()) return json({ enabled: false, error: "Admin is disabled" }, 503);
    requireAdmin(request);
    return json({ enabled: true, ...(await listModerationQueue()) });
  } catch (error) {
    return errorResponse(error);
  }
}
