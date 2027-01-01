import { describe, expect, it } from "vitest";
import { applyHostHeaders, canonicalRedirect } from "../src/lib/edge-host";

describe("edge host rules", () => {
  it("redirects www to the apex host and keeps path and query", () => {
    const response = canonicalRedirect(new Request("https://www.doconfess.com/court/abc?x=1"));
    expect(response?.status).toBe(301);
    expect(response?.headers.get("location")).toBe("https://doconfess.com/court/abc?x=1");
  });

  it("does not redirect the apex host or workers.dev", () => {
    expect(canonicalRedirect(new Request("https://doconfess.com/court"))).toBeNull();
    expect(canonicalRedirect(new Request("https://doconfess.tabletgnine.workers.dev/court"))).toBeNull();
  });

  it("keeps doconfess.com indexable and copies the live frame headers", () => {
    const response = applyHostHeaders(
      new Request("https://doconfess.com/"),
      new Response("ok", { headers: { "x-robots-tag": "noindex" } }),
    );
    expect(response.headers.get("x-robots-tag")).toBeNull();
    expect(response.headers.get("strict-transport-security")).toContain("max-age=63072000");
    expect(response.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(response.headers.get("content-security-policy")).toBe("frame-ancestors 'self'");
  });

  it("marks workers.dev responses noindex", () => {
    const response = applyHostHeaders(
      new Request("https://doconfess.tabletgnine.workers.dev/"),
      new Response("ok"),
    );
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });
});
