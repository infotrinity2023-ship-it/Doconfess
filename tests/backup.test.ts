import { beforeEach, describe, expect, it } from "vitest";
import { exportBackup, importBackup } from "../src/lib/backup";
import { resetTestDb, sqlOne } from "../src/lib/db";
import { createConfession } from "../src/lib/queries";
import { randomUUID } from "node:crypto";

process.env.CG_TEST = "1";

describe("backup", () => {
  beforeEach(async () => {
    await resetTestDb();
  });

  it("exports and reimports posts", async () => {
    const deviceId = randomUUID();
    const post = await createConfession({
      deviceId,
      body: "A backup confession about keeping old letters.",
    });
    const backup = await exportBackup();
    expect(backup.format).toBe("doconfess-backup");
    expect(backup.tables.confessions?.some((row) => row.id === post.id)).toBe(true);

    await resetTestDb();
    const result = await importBackup(backup, true);
    expect(result.imported.confessions).toBeGreaterThan(0);
    const restored = await sqlOne<{ body: string }>(`select body from confessions where id = $1`, [post.id]);
    expect(restored?.body).toContain("keeping old letters");
  });
});
