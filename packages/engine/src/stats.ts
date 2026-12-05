import type { GameState, StatEffects, StatKey } from "./types.js";
export const clamp = (v: number): number => Math.max(0, Math.min(100, v));
export function bump(s: GameState, fx: StatEffects): void {
  for (const k of Object.keys(fx) as StatKey[]) s.st[k] = clamp(s.st[k] + (fx[k] ?? 0));
}
