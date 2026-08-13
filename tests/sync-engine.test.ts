import { describe, expect, it } from "vitest";
import { createCommand, getCorrection, predictPeerPosition } from "../lib/sync-engine";

describe("sync engine", () => {
  it("predicts a playing peer position from the shared timestamp", () => {
    const command = { type: "play" as const, positionMs: 1000, issuedAtMs: 5000, sequence: 1 };
    expect(predictPeerPosition(command, 5200, 0)).toBe(1200);
  });

  it("holds small drift, rate-corrects medium drift, and seeks large drift", () => {
    expect(getCorrection(20).mode).toBe("hold");
    expect(getCorrection(-120).mode).toBe("rate");
    expect(getCorrection(900).mode).toBe("seek");
  });

  it("creates commands with a monotonic sequence payload", () => {
    const command = createCommand("pause", 4200, 7);
    expect(command.type).toBe("pause");
    expect(command.positionMs).toBe(4200);
    expect(command.sequence).toBe(7);
    expect(command.issuedAtMs).toBeGreaterThan(0);
  });
});
