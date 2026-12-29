import { sql, sqlOne } from "./db";

export type RateKind = "post" | "comment" | "reaction" | "report" | "poll";

const LIMITS: Record<RateKind, { device: number; ip: number; windowMinutes: number }> = {
  post: { device: 5, ip: 5, windowMinutes: 60 },
  comment: { device: 20, ip: 30, windowMinutes: 60 },
  reaction: { device: 80, ip: 120, windowMinutes: 60 },
  report: { device: 10, ip: 15, windowMinutes: 60 },
  poll: { device: 40, ip: 60, windowMinutes: 60 },
};

export class RateLimitError extends Error {
  status = 429;
  constructor(message = "Slow down a little. Try again in a bit.") {
    super(message);
  }
}

export async function assertRateLimit(kind: RateKind, deviceId: string, ipHash: string): Promise<void> {
  const limit = LIMITS[kind];
  const deviceCount = await sqlOne<{ n: number }>(
    `select count(*)::int as n from rate_events
     where kind = $1 and device_id = $2 and created_at > now() - make_interval(mins => $3)`,
    [kind, deviceId, limit.windowMinutes],
  );
  if (Number(deviceCount?.n ?? 0) >= limit.device) {
    throw new RateLimitError();
  }
  const ipCount = await sqlOne<{ n: number }>(
    `select count(*)::int as n from rate_events
     where kind = $1 and ip_hash = $2 and created_at > now() - make_interval(mins => $3)`,
    [kind, ipHash, limit.windowMinutes],
  );
  if (Number(ipCount?.n ?? 0) >= limit.ip) {
    throw new RateLimitError();
  }
}

export async function recordRateEvent(kind: RateKind, deviceId: string, ipHash: string): Promise<void> {
  await sql(`insert into rate_events (kind, device_id, ip_hash) values ($1, $2, $3)`, [
    kind,
    deviceId,
    ipHash,
  ]);
}

export function limitsFor(kind: RateKind) {
  return LIMITS[kind];
}
