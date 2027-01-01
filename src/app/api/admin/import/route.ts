import { requireAdmin } from "@/lib/admin";
import { importBackup, pullBackup } from "@/lib/backup";
import { assertSameOriginWrite, errorResponse, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    requireAdmin(request);
    const body = (await request.json()) as {
      replace?: boolean;
      backup?: unknown;
      sourceUrl?: string;
      sourcePassword?: string;
    };
    const replace = body.replace !== false;
    const backup =
      body.sourceUrl && body.sourcePassword
        ? await pullBackup(body.sourceUrl, body.sourcePassword)
        : body.backup;
    const result = await importBackup(backup, replace);
    return json({ ok: true, ...result });
  } catch (error) {
    return errorResponse(error);
  }
}
