import { adminEnabled, isAdminRequest } from "@/lib/admin";
import { json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return json({ enabled: adminEnabled(), signedIn: isAdminRequest(request) });
}
