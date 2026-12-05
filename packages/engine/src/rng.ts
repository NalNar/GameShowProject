/** Seeded, serialisable PRNG (mulberry32). The state lives in GameState.rs so a save resumes the exact sequence. */
export const hashSeed = (s: string): number => {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h | 0;
};
export function nextFloat(s: { rs: number }): number {
  s.rs = (s.rs + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rs ^ (s.rs >>> 15), 1 | s.rs);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
