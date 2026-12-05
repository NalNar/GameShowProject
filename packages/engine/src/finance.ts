import type { Emit, GameState } from "./types.js";
export const TAX_RETAINED = 0.78;
export const WEEKLY_EXPENSES: readonly (readonly [string, number])[] = [["Rent", 250], ["Food", 80], ["Transportation", 45]];
export const WEEKLY_EXPENSE_TOTAL = WEEKLY_EXPENSES.reduce((a, [, n]) => a + n, 0);
export const LEDGER_LIMIT = 80;
export const DEBT_INTEREST = 0.004;
export const formatMoney = (n: number): string => (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
export const weeklyTakeHome = (salary: number): number => Math.round((salary / 52) * TAX_RETAINED);
export function pay(s: GameState, amount: number, label: string, emit: Emit): void {
  s.money += amount;
  s.led.unshift({ wk: s.wk, l: label, a: amount });
  s.led.length = Math.min(s.led.length, LEDGER_LIMIT);
  emit.push({ kind: "transaction", wk: s.wk, label, amount });
}
