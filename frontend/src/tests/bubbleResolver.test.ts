import { describe, expect, it } from "vitest";
import { claimBubble, maybeSpawnBubble, tickBubbles } from "../engine/bubbleResolver";
import { createInitialGame } from "../engine/createInitialGame";

describe("bubbleResolver", () => {
  it("claims credits bubble and increases credits", () => {
    const game = createInitialGame();
    game.bubbles = [
      {
        id: "b1",
        kind: "credits",
        regionId: "gs_mobilecloud",
        x: 50,
        y: 50,
        value: 45,
        remainingMs: 5000,
        totalMs: 10000,
      },
    ];
    const result = claimBubble(game, "b1");
    expect(result.success).toBe(true);
    expect(result.state.credits).toBe(game.credits + 45);
    expect(result.state.bubbles).toHaveLength(0);
  });

  it("expires alert bubbles with trace penalty", () => {
    const game = createInitialGame();
    game.bubbles = [
      {
        id: "a1",
        kind: "alert",
        regionId: "gs_mobilecloud",
        x: 40,
        y: 40,
        value: 10,
        remainingMs: 100,
        totalMs: 10000,
      },
    ];
    const next = tickBubbles(game, 200);
    expect(next.bubbles).toHaveLength(0);
    expect(next.global.trace).toBeGreaterThan(0);
  });

  it("respects max active bubbles cap", () => {
    const game = createInitialGame();
    game.bubbles = [1, 2, 3, 4].map((n) => ({
      id: `b${n}`,
      kind: "credits",
      x: 20 + n * 10,
      y: 40,
      value: 20,
      remainingMs: 5000,
      totalMs: 10000,
    }));
    const next = maybeSpawnBubble(game);
    expect(next.bubbles).toHaveLength(4);
  });
});
