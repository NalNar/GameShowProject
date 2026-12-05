// Differential test: runs the ORIGINAL prototype engine (legacy/office-life-sim.html) next to the new TypeScript engine.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { CHARACTERS, advanceWeek, chooseOption, defaultContent, findEvent, formatMoney, newGame } from "../src/index.js";

const html = readFileSync(new URL("../../../legacy/office-life-sim.html", import.meta.url), "utf8");
const original = html.slice(html.indexOf("/* ================= DATA"), html.indexOf("/* ================= UI"));
// Intentional deviations: self-relationship effects are ignored, and choices immediately select another event.
const FIXED_LINE = "const t=k=='$'?who:k;";
expect(original).toContain(FIXED_LINE);
const code = original.replace(FIXED_LINE, () => FIXED_LINE + "if(t==S.c)continue;") + ";({newGame,choose,advance,E,C})";
const rawCode = original + ";({newGame,choose,advance})";
const sandbox: Record<string, unknown> = { window: {}, console, money: formatMoney };
const legacy = vm.runInNewContext(code, sandbox) as { newGame: (id: string, seed: string) => any; choose: (S: any, i: number) => void; advance: (S: any) => void; E: any[]; C: any[] };
const plain = (o: unknown) => JSON.parse(JSON.stringify(o));

describe("documented deviation from the prototype", () => {
  it("prototype corrupts state with NaN when an effect targets the player; the new engine ignores it", () => {
    const raw = vm.runInNewContext(rawCode, { window: {}, console, money: formatMoney }) as any;
    const L = raw.newGame("jim", "x"), S0 = newGame("jim", "x").state;
    L.ev = { id: "sales_contest", who: "pam" }; raw.choose(L, 1);
    expect(plain(L).rel.jim).toBeNull(); // JSON of NaN
    const S = chooseOption({ ...S0, ev: { id: "sales_contest", who: "pam" } }, 1).state;
    expect(S.rel.jim).toBeUndefined(); expect(S.rel.dwight).toBe(35 + 4);
  });
});

describe("parity with the prototype engine", () => {
  it("uses identical content", () => { expect(plain(defaultContent.events)).toEqual(plain(legacy.E)); expect(plain(defaultContent.characters)).toEqual(plain(legacy.C)); });
  for (const seed of ["scranton", "dunder", "42"]) {
    it(`matches step-for-step for every character (seed "${seed}")`, () => {
      for (const c of CHARACTERS) {
        let L = legacy.newGame(c.id, seed), S = newGame(c.id, seed).state, x = 99, steps = 0;
        expect(S).toEqual(plain(L));
        while (!S.over && steps++ < 700) {
          if (S.ev) {
            const ch = findEvent(defaultContent, S.ev.id)!.ch, allowed = ch.map((h, j) => [h, j] as const).filter(([h]) => !h.need || Object.entries(h.need).every(([k, v]) => (S.st as any)[k] >= v));
            x = (x * 1103515245 + 12345) & 0x7fffffff; const i = allowed[x % allowed.length]![1];
            legacy.choose(L, i); S = chooseOption(S, i).state;
            S.ev = null; S.rs = L.rs;
          } else { legacy.advance(L); S = advanceWeek(S).state; }
          expect(S, `${c.id} step ${steps}`).toEqual(plain(L));
        }
        expect(steps).toBeGreaterThan(100);
      }
    });
  }
});
