import {
  BOT_CREW,
  BREAK_LAYOUT,
  MAP_HALF,
  POWER_LAYOUT,
  PUDDLES,
  ROUND_SECONDS,
  SPOT_LAYOUT,
  TAUNTS,
  TREASURES,
  type BreakKind,
  type PowerKind,
  type TreasureKind,
} from "./data";

export type GameEvent =
  | { type: "dig"; id: string }
  | { type: "find"; id: string; kind: TreasureKind; popup: string }
  | { type: "pickup"; id: string; kind: TreasureKind; points: number }
  | { type: "drop"; id: string }
  | { type: "snatch"; id: string; from: string }
  | { type: "mud"; id: string; target: string }
  | { type: "bump"; id: string; target: string }
  | { type: "smash"; id: string; kind: BreakKind; bonus: number }
  | { type: "taunt"; id: string; line: string }
  | { type: "power"; id: string; kind: PowerKind }
  | { type: "cheer" }
  | { type: "over" };

export type Digger = {
  id: string;
  name: string;
  color: string;
  isPlayer: boolean;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  score: number;
  smash: number;
  kalesh: number;
  holding: string | null;
  mud: boolean;
  slowUntil: number;
  turboUntil: number;
  magnetUntil: number;
  blockedUntil: number;
  power: PowerKind | null;
  digPulse: number;
  khodoUntil: number;
  grabUntil: number;
  taunt: string | null;
  tauntUntil: number;
};

export type Spot = { id: string; x: number; z: number; dug: number; treasureId: string };
export type Treasure = {
  id: string;
  kind: TreasureKind;
  x: number;
  z: number;
  buried: boolean;
  holder: string | null;
};
export type Breakable = {
  id: string;
  kind: BreakKind;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  radius: number;
};
export type PowerDrop = { id: string; kind: PowerKind; x: number; z: number; live: boolean; respawnAt: number };

type Brain = { thinkAt: number; tx: number; tz: number; mode: "dig" | "snatch" | "smash" | "mud" | "power" };

export type Match = {
  time: number;
  left: number;
  over: boolean;
  stress: number;
  diggers: Digger[];
  spots: Spot[];
  treasures: Treasure[];
  breakables: Breakable[];
  powers: PowerDrop[];
  buffalo: { x: number; z: number; targetId: string | null; until: number };
  wanderers: { x: number; z: number; yaw: number }[];
  rng: number;
  events: GameEvent[];
  cheerUntil: number;
  brains: Record<string, Brain>;
};

export type DriveInput = { throttle: number; steer: number };
export type ActionInput = { khodo?: boolean; uthao?: boolean; patko?: boolean; kalesh?: boolean; power?: boolean };

function rand(match: Match): number {
  match.rng = (match.rng * 1664525 + 1013904223) >>> 0;
  return match.rng / 4294967296;
}

function dist(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}

function clampMap(value: number): number {
  return Math.max(-MAP_HALF, Math.min(MAP_HALF, value));
}

function inMud(match: Match, x: number, z: number): boolean {
  return PUDDLES.some((puddle) => dist(x, z, puddle.x, puddle.z) < puddle.r);
}

function diggerById(match: Match, id: string): Digger | undefined {
  return match.diggers.find((item) => item.id === id);
}

function cheer(match: Match) {
  match.cheerUntil = match.time + 1.6;
  match.events.push({ type: "cheer" });
}

function say(match: Match, digger: Digger, line?: string) {
  const text = line ?? TAUNTS[Math.floor(rand(match) * TAUNTS.length)] ?? TAUNTS[0];
  digger.taunt = text;
  digger.tauntUntil = match.time + 2.2;
  digger.kalesh += 1;
  match.events.push({ type: "taunt", id: digger.id, line: text });
}

export function createMatch(playerName: string, playerColor: string, seed = 7): Match {
  const spots: Spot[] = SPOT_LAYOUT.map((spot, index) => ({
    id: `spot-${index}`,
    x: spot.x,
    z: spot.z,
    dug: 0,
    treasureId: `loot-${index}`,
  }));
  const treasures: Treasure[] = SPOT_LAYOUT.map((spot, index) => ({
    id: `loot-${index}`,
    kind: spot.kind,
    x: spot.x,
    z: spot.z,
    buried: true,
    holder: null,
  }));
  const player: Digger = {
    id: "player",
    name: playerName,
    color: playerColor,
    isPlayer: true,
    x: -2,
    z: -2,
    yaw: -0.85,
    speed: 0,
    score: 0,
    smash: 0,
    kalesh: 0,
    holding: null,
    mud: false,
    slowUntil: 0,
    turboUntil: 0,
    magnetUntil: 0,
    blockedUntil: 0,
    power: null,
    digPulse: 0,
    khodoUntil: 0,
    grabUntil: 0,
    taunt: null,
    tauntUntil: 0,
  };
  const bots: Digger[] = BOT_CREW.map((bot, index) => ({
    id: bot.id,
    name: bot.name,
    color: bot.color,
    isPlayer: false,
    x: -8 + index * 6,
    z: 2,
    yaw: -0.3,
    speed: 0,
    score: 0,
    smash: 0,
    kalesh: 0,
    holding: null,
    mud: false,
    slowUntil: 0,
    turboUntil: 0,
    magnetUntil: 0,
    blockedUntil: 0,
    power: null,
    digPulse: 0,
    khodoUntil: 0,
    grabUntil: 0,
    taunt: null,
    tauntUntil: 0,
  }));
  const brains: Record<string, Brain> = {};
  for (const bot of bots) brains[bot.id] = { thinkAt: 0, tx: bot.x, tz: bot.z, mode: "dig" };
  return {
    time: 0,
    left: ROUND_SECONDS,
    over: false,
    stress: 62,
    diggers: [player, ...bots],
    spots,
    treasures,
    breakables: BREAK_LAYOUT.map((item, index) => ({
      id: `break-${index}`,
      kind: item.kind,
      x: item.x,
      z: item.z,
      hp: item.hp,
      maxHp: item.hp,
      radius: item.radius,
    })),
    powers: POWER_LAYOUT.map((item, index) => ({
      id: `power-${index}`,
      kind: item.kind,
      x: item.x,
      z: item.z,
      live: true,
      respawnAt: 0,
    })),
    buffalo: { x: 6, z: -4, targetId: null, until: 0 },
    wanderers: [
      { x: 4, z: -6, yaw: 0.2 },
      { x: 8, z: -3, yaw: 1.4 },
    ],
    rng: seed >>> 0,
    events: [],
    cheerUntil: 0,
    brains,
  };
}

function nearestSpot(match: Match, digger: Digger, max: number): Spot | null {
  let best: Spot | null = null;
  let bestDist = max;
  for (const spot of match.spots) {
    const gap = dist(digger.x, digger.z, spot.x, spot.z);
    if (gap < bestDist) {
      best = spot;
      bestDist = gap;
    }
  }
  return best;
}

function frontPoint(digger: Digger, reach: number): { x: number; z: number } {
  return { x: digger.x + Math.sin(digger.yaw) * reach, z: digger.z + Math.cos(digger.yaw) * reach };
}

function hitBreakable(match: Match, digger: Digger): Breakable | null {
  const front = frontPoint(digger, 2.1);
  let best: Breakable | null = null;
  let bestDist = 3.2;
  for (const item of match.breakables) {
    if (item.hp <= 0) continue;
    const gap = Math.min(dist(digger.x, digger.z, item.x, item.z), dist(front.x, front.z, item.x, item.z));
    if (gap < item.radius + 1.3 && gap < bestDist) {
      best = item;
      bestDist = gap;
    }
  }
  return best;
}

function damageBreakable(match: Match, digger: Digger, item: Breakable) {
  item.hp -= 1;
  digger.digPulse = 0.35;
  if (item.hp > 0) return;
  const bonus = 12 + Math.round((100 - match.stress) / 8);
  digger.score += bonus;
  digger.smash += 1;
  if (digger.isPlayer) match.stress = Math.max(0, match.stress - (item.kind === "tank" ? 22 : item.kind === "matka" ? 8 : 14));
  match.events.push({ type: "smash", id: digger.id, kind: item.kind, bonus });
  if (item.kind !== "matka") cheer(match);
}

function reveal(match: Match, digger: Digger, spot: Spot) {
  const treasure = match.treasures.find((item) => item.id === spot.treasureId);
  if (!treasure || !treasure.buried) return;
  treasure.buried = false;
  treasure.x = spot.x;
  treasure.z = spot.z;
  const info = TREASURES[treasure.kind];
  match.events.push({ type: "find", id: digger.id, kind: treasure.kind, popup: info.popup });
  if (treasure.kind !== "coins") cheer(match);
}

function doKhodo(match: Match, digger: Digger) {
  digger.digPulse = 0.4;
  const smash = hitBreakable(match, digger);
  if (smash) {
    damageBreakable(match, digger, smash);
    match.events.push({ type: "dig", id: digger.id });
    return;
  }
  const spot = nearestSpot(match, digger, 3.3);
  if (spot && spot.dug < 1) {
    spot.dug = Math.min(1, spot.dug + 0.34);
    match.events.push({ type: "dig", id: digger.id });
    if (spot.dug >= 1) reveal(match, digger, spot);
    return;
  }
  if (!digger.holding && !digger.mud && !freeTreasureNear(match, digger, 3.4)) {
    digger.mud = true;
    match.events.push({ type: "dig", id: digger.id });
  }
}

function freeTreasureNear(match: Match, digger: Digger, reach: number): Treasure | null {
  let best: Treasure | null = null;
  let bestDist = reach;
  for (const treasure of match.treasures) {
    if (treasure.buried || treasure.holder) continue;
    const gap = dist(digger.x, digger.z, treasure.x, treasure.z);
    if (gap < bestDist) {
      best = treasure;
      bestDist = gap;
    }
  }
  return best;
}

function takeTreasure(match: Match, digger: Digger, treasure: Treasure) {
  if (digger.holding || digger.mud) return;
  treasure.holder = digger.id;
  digger.holding = treasure.id;
  const points = TREASURES[treasure.kind].points;
  digger.score += points;
  match.events.push({ type: "pickup", id: digger.id, kind: treasure.kind, points });
}

function doUthao(match: Match, digger: Digger) {
  if (digger.holding || digger.mud) return;
  let rival: Digger | null = null;
  let rivalDist = 3.5;
  for (const other of match.diggers) {
    if (other.id === digger.id || !other.holding) continue;
    const gap = dist(digger.x, digger.z, other.x, other.z);
    if (gap < rivalDist) {
      rival = other;
      rivalDist = gap;
    }
  }
  if (rival?.holding) {
    const treasure = match.treasures.find((item) => item.id === rival?.holding);
    if (treasure) {
      const points = TREASURES[treasure.kind].points;
      rival.score = Math.max(0, rival.score - points);
      rival.holding = null;
      treasure.holder = null;
      takeTreasure(match, digger, treasure);
      digger.kalesh += 1;
      match.events.push({ type: "snatch", id: digger.id, from: rival.id });
      say(match, rival, "Arre meri khudai kyun bigaadi?!");
      cheer(match);
      return;
    }
  }
  const reach = match.time < digger.magnetUntil ? 7.5 : 3.2;
  const treasure = freeTreasureNear(match, digger, reach);
  if (treasure) takeTreasure(match, digger, treasure);
}

function doPatko(match: Match, digger: Digger) {
  if (digger.holding) {
    const treasure = match.treasures.find((item) => item.id === digger.holding);
    const front = frontPoint(digger, 2.4);
    if (treasure) {
      treasure.holder = null;
      treasure.x = clampMap(front.x);
      treasure.z = clampMap(front.z);
      treasure.buried = false;
    }
    digger.holding = null;
    match.events.push({ type: "drop", id: digger.id });
    return;
  }
  if (!digger.mud) return;
  let target: Digger | null = null;
  let targetDist = 6.2;
  for (const other of match.diggers) {
    if (other.id === digger.id) continue;
    const gap = dist(digger.x, digger.z, other.x, other.z);
    if (gap < targetDist) {
      target = other;
      targetDist = gap;
    }
  }
  if (!target) return;
  const pit = nearestSpot(match, target, 4.2);
  if (!pit || pit.dug < 0.3) return;
  digger.mud = false;
  target.slowUntil = match.time + 2.8;
  target.score = Math.max(0, target.score - 8);
  const loot = match.treasures.find((item) => item.id === pit.treasureId);
  if (loot && !loot.holder && !loot.buried) {
    loot.buried = true;
    pit.dug = 0.2;
  }
  digger.kalesh += 1;
  match.events.push({ type: "mud", id: digger.id, target: target.id });
  say(match, target);
  cheer(match);
}

function doPower(match: Match, digger: Digger) {
  if (!digger.power) return;
  const kind = digger.power;
  digger.power = null;
  match.events.push({ type: "power", id: digger.id, kind });
  if (kind === "turbo") digger.turboUntil = match.time + 6;
  if (kind === "magnet") digger.magnetUntil = match.time + 8;
  if (kind === "bhains") {
    let nearest: Digger | null = null;
    let nearestDist = 999;
    for (const other of match.diggers) {
      if (other.id === digger.id) continue;
      const gap = dist(digger.x, digger.z, other.x, other.z);
      if (gap < nearestDist) {
        nearest = other;
        nearestDist = gap;
      }
    }
    if (nearest) {
      nearest.blockedUntil = match.time + 5;
      match.buffalo = { x: nearest.x + 1.6, z: nearest.z + 1.2, targetId: nearest.id, until: match.time + 5 };
      cheer(match);
    }
  }
}

function applyActions(match: Match, digger: Digger, actions: ActionInput) {
  if (actions.khodo && match.time >= digger.khodoUntil) {
    digger.khodoUntil = match.time + 0.36;
    doKhodo(match, digger);
  }
  if ((actions.uthao || actions.patko) && match.time >= digger.grabUntil) {
    digger.grabUntil = match.time + 0.28;
    if (actions.uthao) doUthao(match, digger);
    if (actions.patko) doPatko(match, digger);
  }
  if (actions.kalesh && match.time >= digger.tauntUntil - 1.6) say(match, digger);
  if (actions.power) doPower(match, digger);
}

function blockedByWorld(match: Match, x: number, z: number): boolean {
  for (const item of match.breakables) {
    if (item.hp > 0 && dist(x, z, item.x, item.z) < item.radius + 0.7) return true;
  }
  if (dist(x, z, -16, 10) < 3.2) return true;
  if (dist(x, z, 10, -8) < 2.2) return true;
  return false;
}

function moveDigger(match: Match, digger: Digger, input: DriveInput, dt: number) {
  const blocked = match.time < digger.blockedUntil;
  const muddy = match.time < digger.slowUntil || inMud(match, digger.x, digger.z);
  const turbo = match.time < digger.turboUntil;
  const turn = blocked ? 0 : input.steer * (muddy ? 1.5 : 2.3) * dt;
  digger.yaw += turn;
  const top = blocked ? 0 : (turbo ? 15 : 8.2) * (muddy ? 0.42 : 1);
  const want = blocked ? 0 : input.throttle * top;
  digger.speed += (want - digger.speed) * Math.min(1, dt * 5);
  const nx = clampMap(digger.x + Math.sin(digger.yaw) * digger.speed * dt);
  const nz = clampMap(digger.z + Math.cos(digger.yaw) * digger.speed * dt);
  if (!blockedByWorld(match, nx, digger.z)) digger.x = nx;
  else digger.speed *= 0.2;
  if (!blockedByWorld(match, digger.x, nz)) digger.z = nz;
  else digger.speed *= 0.2;
  if (Math.abs(digger.speed) > 7) {
    const smash = hitBreakable(match, digger);
    if (smash && smash.kind !== "matka") damageBreakable(match, digger, smash);
  }
  digger.digPulse = Math.max(0, digger.digPulse - dt);
}

function separate(match: Match) {
  for (let i = 0; i < match.diggers.length; i++) {
    for (let j = i + 1; j < match.diggers.length; j++) {
      const a = match.diggers[i];
      const b = match.diggers[j];
      if (!a || !b) continue;
      const gap = dist(a.x, a.z, b.x, b.z);
      if (gap >= 2.3 || gap < 0.001) continue;
      const push = (2.3 - gap) / 2;
      const dx = (a.x - b.x) / gap;
      const dz = (a.z - b.z) / gap;
      a.x = clampMap(a.x + dx * push);
      a.z = clampMap(a.z + dz * push);
      b.x = clampMap(b.x - dx * push);
      b.z = clampMap(b.z - dz * push);
      const hitter = Math.abs(a.speed) >= Math.abs(b.speed) ? a : b;
      const victim = hitter === a ? b : a;
      if (Math.abs(hitter.speed) > 3.2 && inMud(match, victim.x, victim.z)) {
        victim.slowUntil = match.time + 2.6;
        hitter.kalesh += 1;
        match.events.push({ type: "bump", id: hitter.id, target: victim.id });
        say(match, victim, "Keechad mein dhakka? Yeh kalesh hai!");
      }
    }
  }
}

function collectPowers(match: Match) {
  for (const drop of match.powers) {
    if (!drop.live && match.time >= drop.respawnAt) drop.live = true;
    if (!drop.live) continue;
    for (const digger of match.diggers) {
      if (digger.power) continue;
      if (dist(digger.x, digger.z, drop.x, drop.z) < 2.2) {
        digger.power = drop.kind;
        drop.live = false;
        drop.respawnAt = match.time + 14;
        break;
      }
    }
  }
}

function magnetPull(match: Match, digger: Digger, dt: number) {
  if (match.time >= digger.magnetUntil || digger.holding || digger.mud) return;
  const treasure = freeTreasureNear(match, digger, 8);
  if (!treasure) return;
  const gap = dist(digger.x, digger.z, treasure.x, treasure.z);
  if (gap < 2.3) {
    takeTreasure(match, digger, treasure);
    return;
  }
  treasure.x += ((digger.x - treasure.x) / gap) * 7 * dt;
  treasure.z += ((digger.z - treasure.z) / gap) * 7 * dt;
}

function chooseBrain(match: Match, bot: Digger, brain: Brain) {
  const player = match.diggers[0];
  if (bot.power && rand(match) > 0.45) {
    brain.mode = "power";
    brain.tx = bot.x;
    brain.tz = bot.z;
    return;
  }
  if (player?.holding && dist(bot.x, bot.z, player.x, player.z) < 16 && rand(match) > 0.35) {
    brain.mode = "snatch";
    brain.tx = player.x;
    brain.tz = player.z;
    return;
  }
  if (bot.mud && player && dist(bot.x, bot.z, player.x, player.z) < 18) {
    brain.mode = "mud";
    brain.tx = player.x;
    brain.tz = player.z;
    return;
  }
  const smash = match.breakables.find((item) => item.hp > 0 && item.kind !== "matka");
  if (smash && rand(match) > 0.62) {
    brain.mode = "smash";
    brain.tx = smash.x;
    brain.tz = smash.z - 3;
    return;
  }
  const openPower = match.powers.find((item) => item.live);
  if (openPower && !bot.power && rand(match) > 0.7) {
    brain.mode = "power";
    brain.tx = openPower.x;
    brain.tz = openPower.z;
    return;
  }
  let best: Spot | null = null;
  let bestDist = 999;
  for (const spot of match.spots) {
    if (spot.dug >= 1) {
      const loot = match.treasures.find((item) => item.id === spot.treasureId);
      if (loot && !loot.buried && !loot.holder) {
        brain.mode = "dig";
        brain.tx = loot.x;
        brain.tz = loot.z;
        return;
      }
      continue;
    }
    const gap = dist(bot.x, bot.z, spot.x, spot.z);
    if (gap < bestDist) {
      best = spot;
      bestDist = gap;
    }
  }
  brain.mode = "dig";
  if (best) {
    brain.tx = best.x;
    brain.tz = best.z;
  }
}

function driveToward(bot: Digger, tx: number, tz: number): DriveInput {
  const dx = tx - bot.x;
  const dz = tz - bot.z;
  const want = Math.atan2(dx, dz);
  let diff = want - bot.yaw;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return {
    steer: Math.max(-1, Math.min(1, diff * 1.8)),
    throttle: Math.abs(diff) > 1.15 ? 0.35 : 1,
  };
}

function stepBot(match: Match, bot: Digger, dt: number) {
  const brain = match.brains[bot.id];
  if (!brain) return;
  if (match.time >= brain.thinkAt) {
    chooseBrain(match, bot, brain);
    brain.thinkAt = match.time + 0.45 + rand(match) * 0.3;
    if (rand(match) > 0.82) say(match, bot);
  }
  const drive = driveToward(bot, brain.tx, brain.tz);
  moveDigger(match, bot, drive, dt);
  const gap = dist(bot.x, bot.z, brain.tx, brain.tz);
  const actions: ActionInput = {};
  if (brain.mode === "power" && bot.power && gap < 2) actions.power = true;
  if (gap < 3.1) {
    if (brain.mode === "smash" || brain.mode === "dig") actions.khodo = true;
    if (brain.mode === "snatch" || brain.mode === "dig") actions.uthao = true;
    if (brain.mode === "mud") actions.patko = true;
  }
  if (bot.holding && rand(match) > 0.992) actions.patko = false;
  applyActions(match, bot, actions);
  magnetPull(match, bot, dt);
}

export function stepMatch(match: Match, dt: number, drive: DriveInput, actions: ActionInput) {
  if (match.over) return;
  const step = Math.min(0.05, Math.max(0, dt));
  match.events = [];
  match.time += step;
  match.left = Math.max(0, ROUND_SECONDS - match.time);
  match.stress = Math.min(100, match.stress + step * 1.6);
  const player = match.diggers[0];
  if (player) {
    moveDigger(match, player, drive, step);
    applyActions(match, player, actions);
    magnetPull(match, player, step);
  }
  for (const bot of match.diggers) {
    if (!bot.isPlayer) stepBot(match, bot, step);
  }
  separate(match);
  collectPowers(match);
  for (const walker of match.wanderers) {
    walker.x += Math.sin(walker.yaw) * step * 0.6;
    walker.z += Math.cos(walker.yaw) * step * 0.4;
    if (walker.x < -2 || walker.x > 16 || walker.z < -12 || walker.z > 2) walker.yaw += 1.2;
  }
  if (match.buffalo.targetId && match.time < match.buffalo.until) {
    const target = diggerById(match, match.buffalo.targetId);
    if (target) {
      match.buffalo.x += (target.x + 1.4 - match.buffalo.x) * Math.min(1, step * 3);
      match.buffalo.z += (target.z + 1.1 - match.buffalo.z) * Math.min(1, step * 3);
    }
  }
  if (match.left <= 0) {
    match.over = true;
    match.events.push({ type: "over" });
  }
}

export function ranking(match: Match): Digger[] {
  return [...match.diggers].sort((a, b) => b.score - a.score || b.smash - a.smash);
}

export function awards(match: Match): { mvp: Digger; kalesh: Digger; smash: Digger } {
  const mvp = ranking(match)[0] ?? match.diggers[0]!;
  const kalesh = [...match.diggers].sort((a, b) => b.kalesh - a.kalesh)[0] ?? mvp;
  const smash = [...match.diggers].sort((a, b) => b.smash - a.smash)[0] ?? mvp;
  return { mvp, kalesh, smash };
}

export function endMatch(match: Match) {
  match.left = 0;
  match.over = true;
  match.events = [{ type: "over" }];
}
