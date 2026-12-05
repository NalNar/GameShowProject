import { describe, expect, it } from "vitest";
import { newGame, interact, transferSavings, withdrawSavings, payDebt, takeLoan, purchase, companyAnalytics, GameStateSchema } from "../src/index.js";

describe("expanded social, finance and company systems",()=>{
 it("initializes separate relationship dimensions and updates them through interactions",()=>{
  const s=newGame("jim","systems").state, before=s.social!.pam.friendship;
  const emit:any[]=[];interact(s,"pam","help",emit);
  expect(s.social!.pam.friendship).toBeGreaterThan(before);
  expect(s.social!.pam.trust).toBeGreaterThan(0);
  expect(emit[0].kind).toBe("relationship");
 });
 it("moves cash into and out of savings without losing value",()=>{
  const s=newGame("jim","systems").state, initial=s.money,emit:any[]=[];
  transferSavings(s,100,emit);expect(s.money).toBe(initial-100);expect(s.savings).toBe(100);
  withdrawSavings(s,40,emit);expect(s.money).toBe(initial-60);expect(s.savings).toBe(60);
 });
 it("tracks loan principal, interest-ready debt and repayments",()=>{
  const s=newGame("jim","systems").state,emit:any[]=[];
  takeLoan(s,500,emit);expect(s.debt).toBe(500);expect(s.money).toBeGreaterThan(500);
  payDebt(s,200,emit);expect(s.debt).toBe(300);
 });
 it("records purchases and rejects overspending",()=>{
  const s=newGame("jim","systems").state,emit:any[]=[];
  purchase(s,"Coffee",18,emit);expect(s.purchases?.[0]?.item).toBe("Coffee");
  expect(()=>purchase(s,"Impossible",999999,emit)).toThrow();
 });
 it("exposes branch indicators and keeps state schema valid",()=>{
  const s=newGame("jim","systems").state;const a=companyAnalytics(s);
  expect(a.branch.sales).toBeGreaterThanOrEqual(0);expect(a.people.headcount).toBeGreaterThan(1);
  expect(GameStateSchema.safeParse(s).success).toBe(true);
 });
 it("restores empty dictionaries omitted from older persisted saves",()=>{
  const {fl,seen,...legacyState}=newGame("jim","legacy-save").state;
  const parsed=GameStateSchema.parse(legacyState);
  expect(parsed.fl).toEqual({});
  expect(parsed.seen).toEqual({});
 });
});
