export type StatKey = "iq" | "cha" | "cre" | "eth" | "en" | "hap" | "hp" | "rep" | "str";
export type Dept = "mgmt" | "sales" | "office" | "acct";
export type EventCategory = "prank" | "party" | "sales" | "romance" | "gossip" | "biz" | "career" | "money" | "family" | "chaos";
export type GameOver = "fired" | "resigned" | "retired";
export type StatEffects = Partial<Record<StatKey, number>>;

export interface Choice {
  t: string; o: string;
  fx?: StatEffects; rel?: Record<string, number>; m?: number; set?: string;
  later?: [string, number]; raise?: number; promote?: number; br?: string; need?: StatEffects;
}
export interface EventDef {
  id: string; title: string; cat: EventCategory; w: number; cd: number; desc: string; ch: Choice[];
  not?: string[]; dept?: Dept[]; min?: StatEffects; flag?: string; no?: string; wr?: number; promo?: number;
}
export interface CharacterDef {
  id: string; n: string; t: string; d: Dept; lv: number; sal: number; age: number;
  s: number[]; r: Record<string, number>; l: Partial<Record<EventCategory, number>>; b: string;
}
/** Everything the engine reads. Swap this to add events/characters without touching engine code. */
export interface Content { events: EventDef[]; characters: CharacterDef[]; }

export type OutcomeDelta = [string, number] | [string, number, boolean];
export interface Outcome { o: string; d: OutcomeDelta[]; }
export interface LedgerEntry { wk: number; l: string; a: number; }
export interface CareerEntry { wk: number; t: string; }
export interface PendingEvent { id: string; who: string; }

/** Field names are kept identical to the prototype so existing behaviour and saves stay compatible. */
export interface GameState {
  c: string; seed: string; rs: number; wk: number; wr: number;
  st: Record<StatKey, number>; rel: Record<string, number>;
  money: number; sal: number; lv: number; title: string; dept: Dept; branch: string;
  fl: Record<string, 1>; seen: Record<string, number>; q: [string, number, string][];
  led: LedgerEntry[]; career: CareerEntry[];
  ev: PendingEvent | null; out: Outcome | null; over: GameOver | null; inc: number;
  /** Expanded social and personal finance systems; optional for backwards-compatible saves. */
  social?: Record<string, { friendship: number; trust: number; rivalry: number; interactions: number }>;
  savings?: number; debt?: number;
  purchases?: { wk: number; item: string; cost: number }[];
  company?: { sales: number; morale: number; productivity: number; reputation: number; customerRetention: number };
}
/** Domain facts produced by a step, so the server can persist them to their own collections. */
export type Emitted =
  | { kind: "transaction"; wk: number; label: string; amount: number }
  | { kind: "career"; wk: number; text: string }
  | { kind: "relationship"; wk: number; with: string; delta: number };
export type Emit = Emitted[];
export interface StepResult { state: GameState; emitted: Emitted[]; }
export interface ChoiceResult extends StepResult { outcome: Outcome; }
