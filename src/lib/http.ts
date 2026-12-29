import { createHash, timingSafeEqual } from "node:crypto";
import { isDeviceId } from "./alias";

export function json(data: unknown, status = 200, extra?: HeadersInit): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store", ...extra },
  });
}

export function errorResponse(error: unknown): Response {
  const status = typeof error === "object" && error && "status" in error ? Number((error as { status: number }).status) : 500;
  const message = error instanceof Error ? error.message : "Something went wrong";
  if (status >= 500) {
    console.error(error);
    return json({ error: "Something went wrong" }, 500);
  }
  return json({ error: message }, status || 400);
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "0.0.0.0";
  return request.headers.get("x-real-ip")?.trim() || "0.0.0.0";
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`confess-globe:${ip}`).digest("hex");
}

export function readDeviceId(request: Request): string | null {
  const header = request.headers.get("x-device-id")?.trim();
  if (header && isDeviceId(header) && !header.startsWith("seed-")) return header;
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(/(?:^|;\s*)cg_did=([^;]+)/);
  const fromCookie = match?.[1] ? decodeURIComponent(match[1]) : "";
  if (fromCookie && isDeviceId(fromCookie) && !fromCookie.startsWith("seed-")) return fromCookie;
  return null;
}

export function requireDeviceId(request: Request): string {
  const id = readDeviceId(request);
  if (!id) {
    throw Object.assign(new Error("Missing device id"), { status: 400 });
  }
  return id;
}

export function assertSameOriginWrite(request: Request): void {
  if (request.method === "GET" || request.method === "HEAD") return;
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return;
  if (site) {
    throw Object.assign(new Error("Blocked cross-site request"), { status: 403 });
  }
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    throw Object.assign(new Error("Blocked request"), { status: 403 });
  }
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function readCookie(request: Request, name: string): string | null {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}
