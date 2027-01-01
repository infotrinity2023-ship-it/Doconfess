import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ROUND_SECONDS, SPOT_LAYOUT, TAUNTS } from "../src/lib/khudai-king/data";
import { awards, createMatch, ranking, stepMatch } from "../src/lib/khudai-king/sim";

describe("khudai king", () => {
  it("runs a three minute village round with four diggers", () => {
    const match = createMatch("Raja", "#f0b429", 3);
    expect(ROUND_SECONDS).toBe(180);
    expect(match.diggers).toHaveLength(4);
    expect(match.spots).toHaveLength(SPOT_LAYOUT.length);
    expect(match.left).toBe(180);
    expect(TAUNTS.some((line) => line.includes("licence"))).toBe(true);
  });

  it("lets a digger uncover and pick up treasure", () => {
    const match = createMatch("Raja", "#f0b429", 3);
    const player = match.diggers[0]!;
    const spot = match.spots[0]!;
    player.x = spot.x;
    player.z = spot.z;
    for (let i = 0; i < 30; i++) {
      stepMatch(match, 0.05, { throttle: 0, steer: 0 }, { khodo: i % 8 === 0 });
    }
    const loot = match.treasures.find((item) => item.id === spot.treasureId);
    expect(spot.dug).toBe(1);
    expect(loot?.buried).toBe(false);
    stepMatch(match, 0.05, { throttle: 0, steer: 0 }, { uthao: true });
    expect(player.holding).toBe(loot?.id);
    expect(player.score).toBeGreaterThan(0);
  });

  it("drops stress and pays a bonus when a wall breaks", () => {
    const match = createMatch("Raja", "#f0b429", 3);
    const player = match.diggers[0]!;
    const wall = match.breakables.find((item) => item.kind === "wall")!;
    player.x = wall.x;
    player.z = wall.z - 2;
    player.yaw = 0;
    const stress = match.stress;
    for (let i = 0; i < 40; i++) {
      player.x = wall.x;
      player.z = wall.z - 2;
      stepMatch(match, 0.05, { throttle: 0, steer: 0 }, { khodo: i % 8 === 0 });
    }
    expect(wall.hp).toBe(0);
    expect(match.stress).toBeLessThan(stress);
    expect(player.smash).toBeGreaterThan(0);
    expect(player.score).toBeGreaterThan(0);
  });

  it("ends the round and names the awards", () => {
    const match = createMatch("Raja", "#f0b429", 3);
    match.diggers[0]!.score = 40;
    match.diggers[1]!.kalesh = 5;
    match.diggers[2]!.smash = 4;
    for (let i = 0; i < 20; i++) stepMatch(match, 0.05, { throttle: 0, steer: 0 }, {});
    match.time = 180;
    match.left = 0;
    stepMatch(match, 0.05, { throttle: 1, steer: 0 }, {});
    // force the clock by stepping past the round
    match.time = 179.98;
    match.over = false;
    match.left = 0.02;
    stepMatch(match, 0.05, { throttle: 0, steer: 0 }, {});
    expect(match.over).toBe(true);
    expect(ranking(match)[0]?.id).toBe("player");
    expect(awards(match).kalesh.id).toBe("bablu");
    expect(awards(match).smash.id).toBe("guddu");
  });

  it("keeps the brand name out of the game files", () => {
    const files = [
      "src/lib/khudai-king/data.ts",
      "src/lib/khudai-king/sim.ts",
      "src/components/khudai-king/engine.ts",
      "src/components/khudai-king/khudai-king-app.tsx",
      "src/lib/games.ts",
    ];
    for (const file of files) {
      expect(readFileSync(file, "utf8").toLowerCase()).not.toContain("jcb");
    }
  });
});
