import { EngineError } from "./errors.js";
import { clamp } from "./stats.js";
import { pay } from "./finance.js";
import type { Emit, GameState } from "./types.js";

const ensure = (s:GameState) => {
  s.savings ??= 0; s.debt ??= 0; s.purchases ??= [];
  s.social ??= Object.fromEntries(Object.entries(s.rel).map(([id,v])=>[id,{friendship:v,trust:Math.max(0,v-5),rivalry:Math.max(0,45-v),interactions:0}]));
  s.company ??= {sales:58,morale:62,productivity:60,reputation:55,customerRetention:64};
};
export type SocialAction = "chat"|"gossip"|"help"|"compete";
export function interact(s:GameState, target:string, action:SocialAction, emit:Emit) {
  if(s.over) throw new EngineError("GAME_OVER","This game has ended.");
  ensure(s);
  if(target===s.c || !s.social![target]) throw new EngineError("INVALID_COLLEAGUE","That colleague is not available.");
  const r=s.social![target], rel=s.rel[target]??50;
  const effects:Record<SocialAction,[number,number,number,number,number]> = {
    chat:[5,4,-1,-1,1], gossip:[3,-5,5,1,-1], help:[7,8,-2,2,2], compete:[-3,-2,7,2,3]
  };
  const [f,t,v,rep,stress]=effects[action];
  r.friendship=clamp(r.friendship+f);r.trust=clamp(r.trust+t);r.rivalry=clamp(r.rivalry+v);r.interactions++;
  s.rel[target]=clamp(rel+Math.round((f+t-v)/3));
  s.st.rep=clamp(s.st.rep+rep);s.st.str=clamp(s.st.str+stress);
  emit.push({kind:"relationship",wk:s.wk,with:target,delta:Math.round((f+t-v)/3)});
  return {friendship:r.friendship,trust:r.trust,rivalry:r.rivalry};
}
export function transferSavings(s:GameState, amount:number, emit:Emit) {
  ensure(s); if(!Number.isInteger(amount)||amount<=0||amount>s.money) throw new EngineError("INSUFFICIENT_FUNDS","Enter a valid amount within your available balance.");
  s.savings!+=amount;pay(s, -amount, "Transfer to savings", emit);
}
export function withdrawSavings(s:GameState, amount:number, emit:Emit) {
  ensure(s); if(!Number.isInteger(amount)||amount<=0||amount>s.savings!) throw new EngineError("INSUFFICIENT_SAVINGS","Not enough savings for this withdrawal.");
  s.savings!-=amount;pay(s, amount, "Savings withdrawal", emit);
}
export function takeLoan(s:GameState, amount:number, emit:Emit) {
  ensure(s); if(!Number.isInteger(amount)||amount<100||amount>25000) throw new EngineError("INVALID_LOAN","Loan must be between $100 and $25,000.");
  s.debt!+=amount;pay(s,amount,"Personal loan",emit);
}
export function payDebt(s:GameState, amount:number, emit:Emit) {
  ensure(s); if(!Number.isInteger(amount)||amount<=0||amount>s.money||amount>s.debt!) throw new EngineError("INVALID_DEBT_PAYMENT","Payment must be positive and within both cash and outstanding debt.");
  s.debt!-=amount;pay(s,-amount,"Debt payment",emit);
}
export function purchase(s:GameState,item:string,cost:number,emit:Emit) {
  ensure(s); if(!item.trim()||item.length>70||!Number.isInteger(cost)||cost<=0||cost>s.money) throw new EngineError("INVALID_PURCHASE","Purchase details or available funds are invalid.");
  s.purchases!.unshift({wk:s.wk,item:item.trim(),cost});s.purchases=s.purchases!.slice(0,50);
  pay(s,-cost,`Purchase: ${item.trim()}`,emit);
}
export function companyAnalytics(s:GameState) {
  ensure(s);
  const c=s.company!, recent=s.led.filter(x=>x.wk>=Math.max(0,s.wk-12));
  const income=recent.filter(x=>x.a>0).reduce((a,x)=>a+x.a,0),outflow=recent.filter(x=>x.a<0).reduce((a,x)=>a+Math.abs(x.a),0);
  const relationships=Object.values(s.social!);
  const avg=(key:"friendship"|"trust"|"rivalry")=>relationships.length?Math.round(relationships.reduce((a,x)=>a+x[key],0)/relationships.length):0;
  return {periodWeeks:Math.min(13,s.wk+1),employee:{title:s.title,department:s.dept,performance:s.st.rep,stress:s.st.str},branch:{...c},people:{headcount:relationships.length+1,averageFriendship:avg("friendship"),averageTrust:avg("trust"),averageRivalry:avg("rivalry")},financials:{income,outflow,net:income-outflow,annualSalary:s.sal},career:{weeksInRole:s.wr,level:s.lv+1},trend:{cash:s.money,savings:s.savings,debt:s.debt}};
}
