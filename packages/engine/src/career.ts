import { LADDER } from "./data/constants.js";
import { bump } from "./stats.js";
import type { Emit, GameState } from "./types.js";
export function logCareer(s: GameState, emit: Emit, text: string): void {
  s.career.push({ wk: s.wk, t: text });
  emit.push({ kind: "career", wk: s.wk, text });
}
export function promote(s: GameState, emit: Emit): void {
  if (s.lv >= 7) return;
  s.lv++; s.title = LADDER[s.lv]!; s.wr = 0;
  if (s.lv >= 4) s.dept = "mgmt";
  logCareer(s, emit, "Promoted to " + s.title);
}
export function demote(s: GameState, emit: Emit): void {
  s.lv--; s.title = LADDER[s.lv]!; s.wr = 0;
  s.sal = Math.round((s.sal * 0.9) / 100) * 100;
  bump(s, { rep: 10, hap: -8 });
  logCareer(s, emit, "Demoted to " + s.title);
}
