import { describe, expect, it } from "vitest";
import { ANOMALY_SCENES } from "../src/lib/anomaly-game";
import { AUCTION_CASE, auctionScore } from "../src/lib/auction-game";
import { FALSE_CASE } from "../src/lib/confession-mystery";
import { CRIME_LEVELS, gearAnswer } from "../src/lib/crime-iq";
import { DINNER_CASE } from "../src/lib/dinner-game";
import { GAME_FILES, GAME_IDS, isGameId } from "../src/lib/games";
import { JOURNEY_CASES } from "../src/lib/journey-game";
import { OBJECTION_CASE } from "../src/lib/objection-game";
import { ROULETTE_ROUNDS } from "../src/lib/roulette-game";
import { WITNESS_SCENES } from "../src/lib/witness-game";

describe("khel case files", () => {
  it("lists Khudai King first, then the earlier case files", () => {
    expect(GAME_FILES.map((game) => game.id)).toEqual([...GAME_IDS]);
    expect(GAME_FILES[0]?.id).toBe("khudai-king");
    expect(GAME_FILES.filter((game) => game.isNew)).toHaveLength(10);
    expect(isGameId("khudai-king")).toBe(true);
    expect(isGameId("crime-iq")).toBe(true);
    expect(isGameId("nope")).toBe(false);
  });

  it("keeps crime iq solvable and at least 15 levels", () => {
    expect(CRIME_LEVELS.length).toBeGreaterThanOrEqual(15);
    for (const level of CRIME_LEVELS) {
      expect(level.choices.some((choice) => choice.id === level.answer)).toBe(true);
      if (level.kind === "gears" && level.driver && level.ask) {
        expect(level.answer).toBe(gearAnswer(level.driver, level.ask));
      }
    }
  });

  it("gives witness, anomaly, and journey three fair scenes", () => {
    expect(WITNESS_SCENES).toHaveLength(3);
    for (const scene of WITNESS_SCENES) {
      expect(scene.questions).toHaveLength(5);
      for (const question of scene.questions) {
        expect(question.choices.some((choice) => choice.id === question.answer)).toBe(true);
      }
    }
    expect(ANOMALY_SCENES).toHaveLength(3);
    for (const scene of ANOMALY_SCENES) expect(scene.spots).toHaveLength(5);
    expect(JOURNEY_CASES).toHaveLength(3);
    for (const item of JOURNEY_CASES) {
      expect(item.statements.some((statement) => statement.id === item.impossibleId)).toBe(true);
    }
  });

  it("keeps the logic cases pointed at one answer", () => {
    expect(AUCTION_CASE.clues).toHaveLength(10);
    expect(AUCTION_CASE.credits).toBe(4);
    expect(auctionScore(["gate", "ink", "bag", "receipt"], "farhan")).toMatchObject({ won: true, smart: true });
    expect(DINNER_CASE.culpritId).toBe("vikram");
    expect(FALSE_CASE.contradictions).toHaveLength(3);
    expect(OBJECTION_CASE.rounds).toHaveLength(3);
    expect(ROULETTE_ROUNDS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(ROULETTE_ROUNDS.map((round) => round.answer)).size).toBe(3);
  });
});
