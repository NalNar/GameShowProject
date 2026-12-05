import { demote } from "./career.js";
import { selectNextEvent } from "./events.js";
import { DEBT_INTEREST, WEEKLY_EXPENSES, pay, weeklyTakeHome } from "./finance.js";
import { bump } from "./stats.js";
import type { Content, Emit, GameState } from "./types.js";

export const RETIRE_WEEK = 520;
/** One week: paycheck, expenses, interest, recovery, firing/demotion/retirement checks, then the next event. */
export function tickWeek(s: GameState, content: Content, emit: Emit): void {
  s.wk++; s.wr++; s.out = null;
  const net = weeklyTakeHome(s.sal);
  pay(s, net, "Paycheck", emit); s.inc += net;
  for (const [label, amt] of WEEKLY_EXPENSES) pay(s, -amt, label, emit);
  if (s.money < 0) pay(s, Math.round(s.money * DEBT_INTEREST), "Overdraft interest", emit);
  if ((s.debt ?? 0) > 0) {
    const interest = Math.max(1, Math.round((s.debt ?? 0) * 0.002));
    s.debt = (s.debt ?? 0) + interest;
    pay(s, 0, "Loan interest accrued", emit);
  }
  if (s.company) {
    s.company.productivity = Math.max(0, Math.min(100, s.company.productivity + (s.st.en > 65 ? 1 : -1)));
    s.company.morale = Math.max(0, Math.min(100, s.company.morale + (s.st.hap > 60 ? 1 : -1)));
    s.company.sales = Math.max(0, Math.min(100, s.company.sales + (s.st.rep > 70 ? 1 : 0) - (s.st.str > 80 ? 1 : 0)));
    s.company.reputation = Math.max(0, Math.min(100, s.company.reputation + (s.st.rep > 65 ? 1 : 0)));
    s.company.customerRetention = Math.max(0, Math.min(100, s.company.customerRetention + (s.company.sales > 65 ? 1 : 0) - (s.company.sales < 30 ? 1 : 0)));
  }
  bump(s, { en: 5, str: -2, hap: s.st.str > 75 ? -2 : 0 });
  if (s.st.rep < 12) s.over = "fired";
  else if (s.st.rep < 30 && s.lv > 0 && s.wr > 12) demote(s, emit);
  if (s.wk >= RETIRE_WEEK && !s.over) s.over = "retired";
  if (!s.over) s.ev = selectNextEvent(s, content);
}
