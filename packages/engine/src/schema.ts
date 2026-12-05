import { z } from "zod";
import type { Content } from "./types.js";

const stat = z.enum(["iq", "cha", "cre", "eth", "en", "hap", "hp", "rep", "str"]);
const stats = z.record(stat, z.number());
const stateStats = z.object({
  iq: z.number().min(0).max(100), cha: z.number().min(0).max(100), cre: z.number().min(0).max(100),
  eth: z.number().min(0).max(100), en: z.number().min(0).max(100), hap: z.number().min(0).max(100),
  hp: z.number().min(0).max(100), rep: z.number().min(0).max(100), str: z.number().min(0).max(100),
}).strict();
export const ChoiceSchema = z.object({
  t: z.string().min(1), o: z.string().min(1), fx: stats.optional(), rel: z.record(z.string(), z.number()).optional(), m: z.number().optional(),
  set: z.string().optional(), later: z.tuple([z.string(), z.number().int().positive()]).optional(), raise: z.number().min(0).max(1).optional(),
  promote: z.number().optional(), br: z.string().optional(), need: stats.optional(),
}).strict();
export const EventDefSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/), title: z.string().min(1), cat: z.enum(["prank", "party", "sales", "romance", "gossip", "biz", "career", "money", "family", "chaos"]),
  w: z.number().min(0), cd: z.number().int().min(0), desc: z.string().min(1), ch: z.array(ChoiceSchema).min(1),
  not: z.array(z.string()).optional(), dept: z.array(z.enum(["mgmt", "sales", "office", "acct"])).optional(), min: stats.optional(),
  flag: z.string().optional(), no: z.string().optional(), wr: z.number().optional(), promo: z.number().optional(),
}).strict();
export const GameStateSchema = z.object({
  c: z.string(), seed: z.string(), rs: z.number().int(), wk: z.number().int().min(0), wr: z.number().int().min(0),
  st: stateStats, rel: z.record(z.string(), z.number().min(0).max(100)),
  money: z.number(), sal: z.number().positive(), lv: z.number().int().min(0).max(7), title: z.string(), dept: z.enum(["mgmt", "sales", "office", "acct"]), branch: z.string(),
  fl: z.record(z.string(), z.literal(1)).default({}), seen: z.record(z.string(), z.number()).default({}), q: z.array(z.tuple([z.string(), z.number(), z.string()])),
  led: z.array(z.object({ wk: z.number(), l: z.string(), a: z.number() })), career: z.array(z.object({ wk: z.number(), t: z.string() })),
  ev: z.object({ id: z.string(), who: z.string() }).nullable(), out: z.object({ o: z.string(), d: z.array(z.union([z.tuple([z.string(), z.number()]), z.tuple([z.string(), z.number(), z.boolean()])])) }).nullable(),
  over: z.enum(["fired", "resigned", "retired"]).nullable(), inc: z.number(),
  social: z.record(z.string(), z.object({ friendship:z.number().min(0).max(100), trust:z.number().min(0).max(100), rivalry:z.number().min(0).max(100), interactions:z.number().int().min(0) })).optional(),
  savings: z.number().min(0).optional(), debt: z.number().min(0).optional(),
  purchases: z.array(z.object({wk:z.number(),item:z.string(),cost:z.number().positive()})).optional(),
  company: z.object({sales:z.number().min(0).max(100),morale:z.number().min(0).max(100),productivity:z.number().min(0).max(100),reputation:z.number().min(0).max(100),customerRetention:z.number().min(0).max(100)}).optional(),
}).strict();

/** Cross-reference checks a per-event schema can't do. Returns human-readable problems; empty means valid. */
export function validateContent(c: Content): string[] {
  const p: string[] = [], ids = new Set<string>(), who = new Set(c.characters.map((x) => x.id));
  const setFlags = new Set(c.events.flatMap((e) => e.ch.map((h) => h.set).filter(Boolean)));
  for (const e of c.events) {
    const r = EventDefSchema.safeParse(e);
    if (!r.success) p.push(`${e.id}: ${r.error.issues.map((i) => i.path.join(".") + " " + i.message).join("; ")}`);
    if (ids.has(e.id)) p.push(`duplicate event id ${e.id}`); ids.add(e.id);
    if (e.flag && !setFlags.has(e.flag)) p.push(`${e.id}: requires flag "${e.flag}" that no choice sets`);
    for (const n of e.not ?? []) if (!who.has(n)) p.push(`${e.id}: unknown character in "not": ${n}`);
    for (const h of e.ch) for (const k of Object.keys(h.rel ?? {})) if (k !== "$" && !who.has(k)) p.push(`${e.id}: unknown relationship target ${k}`);
  }
  for (const e of c.events) for (const h of e.ch) if (h.later && !ids.has(h.later[0])) p.push(`${e.id}: delayed event "${h.later[0]}" does not exist`);
  for (const ch of c.characters) { if (ch.s.length !== 9) p.push(`${ch.id}: needs 9 stats`); for (const k of Object.keys(ch.r)) if (!who.has(k)) p.push(`${ch.id}: unknown relationship ${k}`); }
  return p;
}
