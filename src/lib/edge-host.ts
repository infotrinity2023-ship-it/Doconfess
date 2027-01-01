export const CANONICAL_HOST = "doconfess.com";
export const WWW_HOST = "www.doconfess.com";

export function requestHost(request: Request): string {
  const url = new URL(request.url);
  const raw = request.headers.get("host") ?? url.host;
  return raw.split(":")[0]?.trim().toLowerCase() ?? "";
}

export function canonicalRedirect(request: Request): Response | null {
  if (requestHost(request) !== WWW_HOST) return null;
  const url = new URL(request.url);
  url.protocol = "https:";
  url.hostname = CANONICAL_HOST;
  url.port = "";
  return Response.redirect(url.toString(), 301);
}

export function applyHostHeaders(request: Request, response: Response): Response {
  const headers = new Headers(response.headers);
  if (requestHost(request) === CANONICAL_HOST) {
    const robots = headers.get("x-robots-tag");
    if (robots && /noindex/i.test(robots)) headers.delete("x-robots-tag");
    if (!headers.has("strict-transport-security")) {
      headers.set("strict-transport-security", "max-age=63072000; includeSubDomains; preload");
    }
    if (!headers.has("x-frame-options")) headers.set("x-frame-options", "SAMEORIGIN");
    if (!headers.has("content-security-policy")) {
      headers.set("content-security-policy", "frame-ancestors 'self'");
    }
  } else {
    headers.set("x-robots-tag", "noindex, nofollow");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
