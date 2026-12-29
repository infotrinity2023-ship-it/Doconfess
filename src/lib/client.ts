const DEVICE_KEY = "cg_did";

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string) {
  try {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* WebViews may block cookies */
  }
}

export function getDeviceId(): string {
  let id = "";
  try {
    id = localStorage.getItem(DEVICE_KEY) ?? "";
  } catch {
    id = "";
  }
  if (!id) id = readCookie(DEVICE_KEY) ?? "";
  if (!id) {
    id = crypto.randomUUID();
  }
  try {
    localStorage.setItem(DEVICE_KEY, id);
  } catch {
    /* ignore */
  }
  writeCookie(DEVICE_KEY, id);
  return id;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("x-device-id", getDeviceId());
  if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  const res = await fetch(path, { ...init, headers, credentials: "same-origin" });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

export function timeAgo(iso: string, lang: "en" | "hi"): string {
  const delta = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(delta / 60000));
  if (mins < 1) return lang === "hi" ? "abhi" : "just now";
  if (mins < 60) return lang === "hi" ? `${mins} min` : `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return lang === "hi" ? `${hours} ghante` : `${hours}h`;
  const days = Math.floor(hours / 24);
  return lang === "hi" ? `${days} din` : `${days}d`;
}
