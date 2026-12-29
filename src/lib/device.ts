import { aliasFor, isDeviceId } from "./alias";
import { sql, sqlOne } from "./db";

export async function ensureDevice(deviceId: string): Promise<{ id: string; alias: string }> {
  if (!isDeviceId(deviceId) || deviceId.startsWith("seed-")) {
    throw Object.assign(new Error("Invalid device"), { status: 400 });
  }
  const existing = await sqlOne<{ id: string; alias: string }>(
    `select id, alias from devices where id = $1`,
    [deviceId],
  );
  if (existing) return existing;
  const alias = aliasFor(deviceId);
  await sql(`insert into devices (id, alias) values ($1, $2) on conflict (id) do nothing`, [
    deviceId,
    alias,
  ]);
  return (await sqlOne<{ id: string; alias: string }>(`select id, alias from devices where id = $1`, [
    deviceId,
  ]))!;
}
