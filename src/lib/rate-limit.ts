import { sql, sqlOne } from "./db";

export type RateKind = "post" | "comment" | "reaction" | "report" | "poll" | "vote" | "case";

const ADMIN_LOGIN_WINDOW_MINUTES = 15;
const ADMIN_LOGIN_IP_FAILURES = 5;
const ADMIN_LOGIN_GLOBAL_FAILURES = 25;

const LIMITS: Record<RateKind, { device: number; ip: number; windowMinutes: number }> = {
  post: { device: 5, ip: 5, windowMinutes: 60 },
  comment: { device: 20, ip: 30, windowMinutes: 60 },
  reaction: { device: 80, ip: 120, windowMinutes: 60 },
  report: { device: 10, ip: 15, windowMinutes: 60 },
  poll: { device: 40, ip: 60, windowMinutes: 60 },
  vote: { device: 40, ip: 60, windowMinutes: 60 },
  case: { device: 5, ip: 8, windowMinutes: 60 },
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

export async function assertAdminLoginAllowed(ipHash: string): Promise<void> {
  const ipCount = await sqlOne<{ n: number }>(
    `select count(*)::int as n from rate_events
     where kind = 'admin_login' and ip_hash = $1
       and created_at > now() - make_interval(mins => $2)`,
    [ipHash, ADMIN_LOGIN_WINDOW_MINUTES],
  );
  if (Number(ipCount?.n ?? 0) >= ADMIN_LOGIN_IP_FAILURES) {
    throw new RateLimitError("Too many sign-in attempts. Try again later.");
  }
  const globalCount = await sqlOne<{ n: number }>(
    `select count(*)::int as n from rate_events
     where kind = 'admin_login'
       and created_at > now() - make_interval(mins => $1)`,
    [ADMIN_LOGIN_WINDOW_MINUTES],
  );
  if (Number(globalCount?.n ?? 0) >= ADMIN_LOGIN_GLOBAL_FAILURES) {
    throw new RateLimitError("Too many sign-in attempts. Try again later.");
  }
}

export async function recordAdminLoginFailure(ipHash: string): Promise<void> {
  await sql(`insert into rate_events (kind, device_id, ip_hash) values ('admin_login', null, $1)`, [ipHash]);
}

export async function clearAdminLoginFailures(ipHash: string): Promise<void> {
  await sql(`delete from rate_events where kind = 'admin_login' and ip_hash = $1`, [ipHash]);
}
