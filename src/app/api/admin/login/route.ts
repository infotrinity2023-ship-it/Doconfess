import { adminEnabled, adminPassword, adminToken } from "@/lib/admin";
import { assertSameOriginWrite, errorResponse, json, safeEqual } from "@/lib/http";

export const dynamic = "force-dynamic";

function pad(value: string): string {
  return value.padEnd(128, "\0").slice(0, 128);
}

export async function POST(request: Request) {
  try {
    assertSameOriginWrite(request);
    if (!adminEnabled()) return json({ error: "Admin is disabled" }, 503);
    const body = (await request.json()) as { password?: string };
    const given = body.password ?? "";
    const expected = adminPassword();
    if (given.length !== expected.length || !safeEqual(pad(given), pad(expected))) {
      return json({ error: "Wrong password" }, 401);
    }
    const token = adminToken();
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return json({ ok: true }, 200, {
      "set-cookie": `cg_admin=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secure}`,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
