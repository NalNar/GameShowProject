import { nextFloat } from "./rng.js";
import type { CharacterDef, Content, EventDef, GameState, PendingEvent, StatKey } from "./types.js";
export const findEvent = (c: Content, id: string): EventDef | undefined => c.events.find((e) => e.id === id);
export const findCharacter = (c: Content, id: string): CharacterDef | undefined => c.characters.find((x) => x.id === id);

/** Eligibility rules: roster, department, stat minimums, flags, time in role, promotion cap, cooldown. */
export function isEligible(e: EventDef, s: GameState): boolean {
  if (e.not?.includes(s.c) || (e.dept && !e.dept.includes(s.dept))) return false;
  for (const k of Object.keys(e.min ?? {}) as StatKey[]) if (s.st[k] < (e.min?.[k] ?? 0)) return false;
  if (e.flag && !s.fl[e.flag]) return false;
  if (e.no && s.fl[e.no]) return false;
  if (e.wr && s.wr < e.wr) return false;
  if (e.promo && s.lv >= 7) return false;
  const seen = s.seen[e.id];
  if (seen != null && s.wk - seen < e.cd) return false;
  return true;
}

/** Due delayed events first; otherwise optionally allow quiet weeks before a weighted character-biased draw. */
export function selectNextEvent(s: GameState, content: Content, allowQuietWeek = true): PendingEvent | null {
  let e: EventDef | undefined;
  let who: string | undefined;
  const qi = s.q.findIndex((x) => x[1] <= s.wk);
  if (qi >= 0) {
    const due = s.q.splice(qi, 1)[0]!;
    e = findEvent(content, due[0]); who = due[2];
  } else {
    if (allowQuietWeek && nextFloat(s) < 0.1) return null;
    const like = findCharacter(content, s.c)?.l ?? {};
    const pool = content.events.map((x) => [x, isEligible(x, s) ? x.w * (like[x.cat] || 1) : 0] as const).filter((p) => p[1] > 0);
    const total = pool.reduce((a, p) => a + p[1], 0);
    if (!total) return null;
    let r = nextFloat(s) * total;
    e = (pool.find((p) => (r -= p[1]) < 0) ?? pool[0]!)[0];
  }
  if (!e) return null;
  const others = content.characters.filter((x) => x.id !== s.c);
  return { id: e.id, who: who ?? others[Math.floor(nextFloat(s) * others.length)]!.id };
}
