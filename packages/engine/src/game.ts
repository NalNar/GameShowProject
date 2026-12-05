import { CHARACTERS } from "./data/characters.js";
import { EVENTS } from "./data/events.js";
import { STAT_KEYS } from "./data/constants.js";
import { logCareer } from "./career.js";
import { applyChoice, choiceIsLocked } from "./decisions.js";
import { EngineError } from "./errors.js";
import { findCharacter, findEvent, selectNextEvent } from "./events.js";
import { hashSeed } from "./rng.js";
import { tickWeek } from "./progression.js";
import type { ChoiceResult, Content, Emit, GameState, StepResult } from "./types.js";

export const defaultContent: Content = { events: EVENTS, characters: CHARACTERS };
const guardOpen = (s: GameState) => { if (s.over) throw new EngineError("GAME_OVER", "This game has ended."); };

/** Public API. Every function is pure from the caller's view: it clones the input and returns a new state. */
export function newGame(characterId: string, seed: string, content: Content = defaultContent): StepResult {
  const c = findCharacter(content, characterId);
  if (!c) throw new EngineError("UNKNOWN_CHARACTER", `Unknown character: ${characterId}`);
  const emit: Emit = [], st = {} as GameState["st"], rel: GameState["rel"] = {};
  STAT_KEYS.forEach((k, i) => (st[k] = c.s[i]!));
  for (const o of content.characters) if (o.id !== c.id) rel[o.id] = c.r[o.id] ?? 50;
  const s: GameState = { c: c.id, seed, rs: hashSeed(seed), wk: 0, wr: 0, st, rel, money: Math.round(c.sal / 12), sal: c.sal, lv: c.lv, title: c.t,
    dept: c.d, branch: "Scranton", fl: {}, seen: {}, q: [], led: [], career: [], ev: null, out: null, over: null, inc: 0,
    social: Object.fromEntries(content.characters.filter(o=>o.id!==c.id).map(o=>{const score=c.r[o.id]??50;return [o.id,{friendship:score,trust:Math.max(0,Math.min(100,score-5)),rivalry:Math.max(0,45-score),interactions:0}]})),
    savings:0,debt:0,purchases:[],company:{sales:58,morale:62,productivity:60,reputation:55,customerRetention:64} };
  logCareer(s, emit, "Started as " + c.t + " in Scranton");
  s.ev = selectNextEvent(s, content);
  return { state: s, emitted: emit };
}

export function chooseOption(prev: GameState, index: number, content: Content = defaultContent): ChoiceResult {
  guardOpen(prev);
  if (!prev.ev) throw new EngineError("NO_PENDING_EVENT", "There is no event to respond to.");
  const def = findEvent(content, prev.ev.id), ch = Number.isInteger(index) ? def?.ch[index] : undefined;
  if (!def || !ch) throw new EngineError("INVALID_CHOICE", "That choice does not exist.");
  if (choiceIsLocked(prev, ch.need)) throw new EngineError("CHOICE_LOCKED", "Your stats do not meet this choice's requirements.");
  const s = structuredClone(prev), emitted: Emit = [];
  applyChoice(s, index, content, emitted);
  s.ev = selectNextEvent(s, content, false);
  return { state: s, emitted, outcome: s.out! };
}

export function advanceWeek(prev: GameState, content: Content = defaultContent): StepResult {
  guardOpen(prev);
  if (prev.ev) throw new EngineError("EVENT_PENDING", "Respond to the current event before advancing.");
  const s = structuredClone(prev), emitted: Emit = [];
  tickWeek(s, content, emitted);
  return { state: s, emitted };
}

export function resign(prev: GameState): StepResult {
  guardOpen(prev);
  const s = structuredClone(prev), emitted: Emit = [];
  s.over = "resigned"; logCareer(s, emitted, "Resigned from " + s.title);
  return { state: s, emitted };
}
