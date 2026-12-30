import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import sitemap from "../src/app/sitemap";
import robots from "../src/app/robots";
import { resetTestDb, sql } from "../src/lib/db";
import { createConfession, getPostVisibility } from "../src/lib/queries";
import { SITE_URL, absoluteUrl, postExcerpt, postShareUrl, postTitle } from "../src/lib/site";

process.env.CG_TEST = "1";

describe("canonical site urls", () => {
  it("defaults to doconfess.com", () => {
    expect(SITE_URL).toBe("https://doconfess.com");
    expect(absoluteUrl("/sitemap.xml")).toBe("https://doconfess.com/sitemap.xml");
    expect(postShareUrl("abc")).toBe("https://doconfess.com/c/abc");
  });

  it("builds a post title and excerpt", () => {
    expect(postTitle("Chai", "Chai ya coffee?")).toBe("Chai");
    expect(postTitle(null, "Office mein sabse annoying kya hai aaj")).toBe(
      "Office mein sabse annoying kya hai aaj",
    );
    expect(postExcerpt("short")).toBe("short");
    expect(postExcerpt("a".repeat(200)).endsWith("…")).toBe(true);
  });

  it("points robots at the canonical sitemap and blocks admin and api", () => {
    const doc = robots();
    expect(doc.sitemap).toBe("https://doconfess.com/sitemap.xml");
    expect(doc.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/"],
    });
  });
});

describe("sitemap", () => {
  beforeEach(async () => {
    await resetTestDb();
  });

  it("lists public pages and skips hidden or deleted posts", async () => {
    const author = randomUUID();
    const visible = await createConfession({
      deviceId: author,
      title: "Public note",
      body: "A public confession for the sitemap.",
    });
    const hidden = await createConfession({
      deviceId: author,
      body: "This one will be hidden from search.",
    });
    const deleted = await createConfession({
      deviceId: author,
      body: "This one will be deleted from the board.",
    });
    await sql(`update confessions set hidden = true where id = $1`, [hidden.id]);
    await sql(`update confessions set deleted = true where id = $1`, [deleted.id]);

    expect(await getPostVisibility(visible.id)).toBe("public");
    expect(await getPostVisibility(hidden.id)).toBe("hidden");
    expect(await getPostVisibility(deleted.id)).toBe("missing");

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain("https://doconfess.com/");
    expect(urls).toContain("https://doconfess.com/explore");
    expect(urls).toContain("https://doconfess.com/guidelines");
    expect(urls).toContain("https://doconfess.com/?type=gossip");
    expect(urls).toContain("https://doconfess.com/?category=Love");
    expect(urls).toContain(`https://doconfess.com/c/${visible.id}`);
    expect(urls).not.toContain(`https://doconfess.com/c/${hidden.id}`);
    expect(urls).not.toContain(`https://doconfess.com/c/${deleted.id}`);
    const post = entries.find((entry) => entry.url === `https://doconfess.com/c/${visible.id}`);
    expect(post?.lastModified).toBeTruthy();
  });
});
