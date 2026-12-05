import type { EventCategory, StatKey } from "../types.js";
// Extracted verbatim from the prototype (legacy/office-life-sim.html).
export const STAT_KEYS: readonly StatKey[] = ['iq','cha','cre','eth','en','hap','hp','rep','str'];
export const STAT_LABELS: Record<StatKey, string> = {hap:'Happiness',hp:'Health',iq:'Intelligence',cha:'Charisma',cre:'Creativity',eth:'Work ethic',en:'Energy',rep:'Reputation',str:'Stress'};
export const CATEGORY_LABELS: Record<EventCategory, string> = {prank:'Workplace prank',party:'Office party',sales:'Sales competition',romance:'Office romance',gossip:'Workplace gossip',biz:'Business opportunity',career:'Career',money:'Personal expense',family:'Family',chaos:'Workplace chaos'};
export const LADDER: readonly string[] = ['Intern','Receptionist','Sales Representative','Senior Sales Representative','Assistant Regional Manager','Regional Manager','Branch Manager','Corporate Executive'];
