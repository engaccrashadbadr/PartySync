export type SyncCommand =
  | { type: "play"; positionMs: number; issuedAtMs: number; sequence: number }
  | { type: "pause"; positionMs: number; issuedAtMs: number; sequence: number }
  | { type: "seek"; positionMs: number; issuedAtMs: number; sequence: number };

export type PeerSnapshot = {
  id: string;
  name: string;
  transport: "wifi" | "bluetooth";
  latencyMs: number;
  clockOffsetMs: number;
  lastSequence: number;
};

/**
 * Calculates the target position on a peer using a shared monotonic timestamp.
 * Wi‑Fi carries control messages; Bluetooth is reserved for discovery and
 * can provide a fallback path when a local network is not yet selected.
 */
export function predictPeerPosition(command: SyncCommand, nowMs: number, offsetMs: number) {
  const elapsed = Math.max(0, nowMs - command.issuedAtMs + offsetMs);
  return command.type === "play" ? command.positionMs + elapsed : command.positionMs;
}

/**
 * Converts drift into a gentle playback-rate correction. Large drift is
 * handled by a seek; small drift avoids audible jumps by changing speed.
 */
export function getCorrection(driftMs: number) {
  const absolute = Math.abs(driftMs);
  if (absolute < 35) return { mode: "hold" as const, rate: 1, seekMs: 0 };
  if (absolute > 850) return { mode: "seek" as const, rate: 1, seekMs: driftMs };
  const rate = driftMs > 0 ? 0.985 : 1.015;
  return { mode: "rate" as const, rate, seekMs: 0 };
}

export function createCommand(type: SyncCommand["type"], positionMs: number, sequence: number): SyncCommand {
  return { type, positionMs, issuedAtMs: Date.now(), sequence } as SyncCommand;
}
