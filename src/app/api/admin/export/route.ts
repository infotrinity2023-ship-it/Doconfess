import { requireAdmin } from "@/lib/admin";
import { exportBackup } from "@/lib/backup";
import { errorResponse } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    requireAdmin(request);
    const backup = await exportBackup();
    return new Response(JSON.stringify(backup), {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": 'attachment; filename="doconfess-backup.json"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
