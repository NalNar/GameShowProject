import { STAT_LABELS } from "./data/constants.js";
import { promote, logCareer } from "./career.js";
import { findCharacter, findEvent } from "./events.js";
import { formatMoney, pay } from "./finance.js";
import { clamp } from "./stats.js";
import type { Content, Emit, GameState, OutcomeDelta, StatKey } from "./types.js";

export const choiceIsLocked = (s: GameState, need: Partial<Record<StatKey, number>> | undefined): boolean =>
  !!need && (Object.keys(need) as StatKey[]).some((k) => s.st[k] < (need[k] ?? 0));

/** Applies one choice to the pending event (mutates s). Order of effects matches the prototype. */
export function applyChoice(s: GameState, index: number, content: Content, emit: Emit): void {
  const ev = s.ev!, def = findEvent(content, ev.id)!, ch = def.ch[index]!, who = ev.who, d: OutcomeDelta[] = [];
  for (const k of Object.keys(ch.fx ?? {}) as StatKey[]) { const v = ch.fx![k]!; s.st[k] = clamp(s.st[k] + v); d.push([STAT_LABELS[k], v, k === "str"]); }
  for (const k of Object.keys(ch.rel ?? {})) {
    const t = k === "$" ? who : k, v = ch.rel![k]!;
    if (t === s.c) continue; // effects aimed at the player themself are ignored (the prototype turned these into NaN)
    s.rel[t] = clamp((s.rel[t] ?? 50) + v);
    d.push([findCharacter(content, t)!.n.split(" ")[0] + " relationship", v]);
    emit.push({ kind: "relationship", wk: s.wk, with: t, delta: v });
  }
  if (ch.m) { pay(s, ch.m, def.title, emit); d.push(["Money", ch.m]); }
  if (ch.set) s.fl[ch.set] = 1;
  if (ch.later) s.q.push([ch.later[0], s.wk + ch.later[1], who]);
  if (ch.raise) { s.sal = Math.round((s.sal * (1 + ch.raise)) / 100) * 100; logCareer(s, emit, "Salary raised to " + formatMoney(s.sal)); }
  if (ch.promote) promote(s, emit);
  if (ch.br) { s.branch = ch.br; logCareer(s, emit, "Transferred to " + ch.br); }
  s.seen[ev.id] = s.wk;
  s.out = { o: ch.o.replace("{who}", findCharacter(content, who)!.n.split(" ")[0]!), d };
  s.ev = null;
}
