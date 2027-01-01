import { beforeEach, describe, expect, it } from "vitest";
import { exportBackup, importBackup } from "../src/lib/backup";
import { resetTestDb, sqlOne } from "../src/lib/db";
import { createComment, createConfession } from "../src/lib/queries";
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
    const parent = await createComment({
      confessionId: post.id,
      deviceId,
      body: "Parent reply kept with the post.",
    });
    const child = await createComment({
      confessionId: post.id,
      deviceId,
      parentId: parent.id,
      body: "Child reply kept with the same id.",
    });
    const backup = await exportBackup();
    expect(backup.format).toBe("doconfess-backup");
    expect(backup.tables.confessions?.some((row) => row.id === post.id)).toBe(true);

    await resetTestDb();
    const result = await importBackup(backup);
    expect(result.imported.confessions).toBeGreaterThan(0);
    const restored = await sqlOne<{ body: string }>(`select body from confessions where id = $1`, [post.id]);
    expect(restored?.body).toContain("keeping old letters");
    const restoredChild = await sqlOne<{ id: string; parent_id: string }>(
      `select id, parent_id from comments where id = $1`,
      [child.id],
    );
    expect(restoredChild?.id).toBe(child.id);
    expect(restoredChild?.parent_id).toBe(parent.id);

    const again = await importBackup({
      ...backup,
      tables: {
        ...backup.tables,
        confessions: (backup.tables.confessions ?? []).map((row) =>
          row.id === post.id ? { ...row, body: "Updated letters after the second import." } : row,
        ),
      },
    });
    expect(again.imported.confessions).toBe(result.imported.confessions);
    const same = await sqlOne<{ id: string; body: string }>(`select id, body from confessions where id = $1`, [post.id]);
    expect(same?.id).toBe(post.id);
    expect(same?.body).toContain("Updated letters");
  });
});
