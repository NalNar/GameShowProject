import { describe, expect, it } from "vitest";
import { CHARACTERS, EngineError, GameStateSchema, LADDER, RETIRE_WEEK, advanceWeek, chooseOption, defaultContent, isEligible, newGame, resign,
  selectNextEvent, weeklyTakeHome, findEvent, type GameState } from "../src/index.js";

const quiet = (id: string, seed = "t"): GameState => { const s = newGame(id, seed).state; s.ev = null; return s; };
const withEvent = (s: GameState, id: string, who = "jim"): GameState => ({ ...s, ev: { id, who } });
const code = (fn: () => unknown) => { try { fn(); } catch (e) { return (e as EngineError).code; } return "none"; };

describe("initialisation", () => {
  it("starts each character in a different place", () => {
    const m = newGame("michael", "x").state, r = newGame("ryan", "x").state;
    expect([m.lv, m.title, m.dept]).toEqual([5, "Regional Manager", "mgmt"]);
    expect([r.lv, r.title, r.money]).toEqual([0, "Temp", Math.round(28000 / 12)]);
    expect(m.rel.pam).toBe(65); expect(m.rel.jim).toBe(50);
  });
  it("rejects an unknown character", () => expect(code(() => newGame("toby", "x"))).toBe("UNKNOWN_CHARACTER"));
});

describe("randomness", () => {
  it("immediately selects another event after each choice", () => {
    const s = withEvent(quiet("pam"), "car_trouble");
    const result = chooseOption(s, 0);
    expect(result.state.ev).not.toBeNull();
    expect(result.state.ev?.id).not.toBe("car_trouble");
    expect(result.state.wk).toBe(s.wk);
    expect(s.ev?.id).toBe("car_trouble");
  });
  it("is deterministic for a seed and varies across seeds", () => {
    const run = (seed: string) => { let s = newGame("jim", seed).state; const ids: string[] = []; for (let i = 0; i < 40; i++) { if (s.ev) { ids.push(s.ev.id); s = chooseOption(s, 0).state; } else s = advanceWeek(s).state; } return ids.join(); };
    expect(run("a")).toBe(run("a")); expect(run("a")).not.toBe(run("b"));
  });
  it("never offers an event inside its cooldown", () => {
    const s = quiet("pam"), e = findEvent(defaultContent, "fire_drill")!;
    s.seen[e.id] = 5; s.wk = 10; expect(isEligible(e, s)).toBe(false); s.wk = 25; expect(isEligible(e, s)).toBe(true);
  });
});

describe("eligibility", () => {
  it("applies roster, department and stat gates", () => {
    const jelly = findEvent(defaultContent, "jelly_stapler")!, contest = findEvent(defaultContent, "sales_contest")!, promo = findEvent(defaultContent, "promo_offer")!;
    expect(isEligible(jelly, quiet("jim"))).toBe(false); expect(isEligible(jelly, quiet("pam"))).toBe(true);
    expect(isEligible(contest, quiet("pam"))).toBe(false); expect(isEligible(contest, quiet("dwight"))).toBe(true);
    const s = quiet("jim"); s.st.rep = 70; s.st.eth = 60; s.wr = 10; expect(isEligible(promo, s)).toBe(false); s.wr = 30; expect(isEligible(promo, s)).toBe(true);
    s.lv = 7; expect(isEligible(promo, s)).toBe(false);
  });
  it("makes follow-ups depend on earlier decisions", () => {
    const back = findEvent(defaultContent, "prank_back")!, s = quiet("pam");
    expect(isEligible(back, s)).toBe(false);
    s.fl.pranked = 1; expect(isEligible(back, s)).toBe(true);
  });
});

describe("decisions", () => {
  it("applies stat, relationship and money effects with clamping, and reports them", () => {
    const s = withEvent(quiet("pam"), "jelly_stapler"); s.st.rep = 1; s.rel.jim = 98;
    const r = chooseOption(s, 0);
    expect(r.state.st.cha).toBe(s.st.cha + 3); expect(r.state.st.rep).toBe(0); expect(r.state.rel.jim).toBe(100); expect(r.state.fl.pranked).toBe(1);
    expect(r.state.ev).not.toBeNull(); expect(r.outcome.d.length).toBeGreaterThan(0); expect(r.emitted.some((e) => e.kind === "relationship")).toBe(true);
    const m = chooseOption(withEvent(quiet("pam"), "car_trouble"), 0);
    expect(m.state.money).toBe(quiet("pam").money - 620); expect(m.emitted).toContainEqual({ kind: "transaction", wk: 0, label: "Strange Noise", amount: -620 });
  });
  it("queues delayed consequences and resolves them with the original colleague", () => {
    const r = chooseOption(withEvent(quiet("pam"), "help_colleague", "oscar"), 0);
    expect(r.state.q).toEqual([["favor", 10, "oscar"]]);
    const s = { ...r.state, wk: 10, ev: null }; expect(selectNextEvent(s, defaultContent)).toEqual({ id: "favor", who: "oscar" });
  });
  it("handles promotions, raises and transfers", () => {
    const p = chooseOption(withEvent(quiet("jim"), "promo_offer"), 0).state;
    expect([p.lv, p.title, p.sal]).toEqual([3, LADDER[3], Math.round((42000 * 1.12) / 100) * 100]);
    expect(p.career.map((c) => c.t)).toContain("Promoted to Senior Sales Representative");
    expect(chooseOption(withEvent(quiet("jim"), "layoffs"), 1).state.branch).toBe("Stamford");
  });
  it("enforces server-side choice rules", () => {
    const s = withEvent(quiet("kevin"), "promo_offer"); s.st.cha = 20;
    expect(code(() => chooseOption(s, 1))).toBe("CHOICE_LOCKED"); expect(code(() => chooseOption(s, 9))).toBe("INVALID_CHOICE");
    expect(code(() => chooseOption(s, -1))).toBe("INVALID_CHOICE"); expect(code(() => chooseOption(quiet("kevin"), 0))).toBe("NO_PENDING_EVENT");
  });
});

describe("weekly progression and finance", () => {
  it("pays, charges expenses and logs the ledger", () => {
    const s = quiet("pam"), n = advanceWeek(s);
    expect(n.state.money).toBe(s.money + weeklyTakeHome(32000) - 375); expect(n.state.inc).toBe(weeklyTakeHome(32000));
    expect(n.state.led.slice(0, 4).map((l) => l.l).reverse()).toEqual(["Paycheck", "Rent", "Food", "Transportation"]); expect(n.state.wk).toBe(1);
  });
  it("charges interest on debt", () => { const s = quiet("pam"); s.money = -1000; expect(advanceWeek(s).state.led[0]).toMatchObject({ l: "Interest on debt", a: -4 }); });
  it("blocks advancing while an event is pending, and never mutates its input", () => {
    expect(code(() => advanceWeek(withEvent(quiet("jim"), "fire_drill")))).toBe("EVENT_PENDING");
    const s = quiet("jim"), before = JSON.stringify(s); advanceWeek(s); expect(JSON.stringify(s)).toBe(before);
  });
  it("demotes, fires and retires", () => {
    const d = quiet("stanley"); d.st.rep = 25; d.wr = 12; const r = advanceWeek(d).state;
    expect([r.lv, r.title, r.sal, r.st.rep]).toEqual([2, LADDER[2], 46800, 35]);
    const f = quiet("stanley"); f.st.rep = 5; expect(advanceWeek(f).state.over).toBe("fired");
    const t = quiet("stanley"); t.wk = RETIRE_WEEK - 1; expect(advanceWeek(t).state.over).toBe("retired");
  });
  it("resigns, then refuses further play", () => {
    const r = resign(quiet("angela")).state; expect(r.over).toBe("resigned"); expect(code(() => advanceWeek(r))).toBe("GAME_OVER");
    expect(code(() => resign(r))).toBe("GAME_OVER");
  });
});

describe("long-run soak", () => {
  it("plays every character for 10 years with valid, persistable state", () => {
    for (const c of CHARACTERS) {
      let s = newGame(c.id, "soak-" + c.id).state, x = 7;
      for (let i = 0; i < 600 && !s.over; i++) {
        if (s.ev) { const ch = findEvent(defaultContent, s.ev.id)!.ch; const ok = ch.map((h, j) => [h, j] as const).filter(([h]) => !h.need || Object.entries(h.need).every(([k, v]) => s.st[k as keyof typeof s.st] >= v)); x = (x * 1103515245 + 12345) & 0x7fffffff; s = chooseOption(s, ok[x % ok.length]![1]).state; }
        else s = advanceWeek(s).state;
        expect(Object.values(s.st).every((v) => v >= 0 && v <= 100)).toBe(true);
      }
      expect(GameStateSchema.safeParse(s).success).toBe(true);
    }
  });
});
