import type { Character, EventDef, GameSave } from './types';
export class ApiError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
  }
}
const API = import.meta.env.DEV ? (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') : '';
export async function api<T>(path:string, init:RequestInit = {}):Promise<T>{
  const headers = new Headers(init.headers); headers.set('Content-Type','application/json');
  const shareToken = new URLSearchParams(window.location.search).get('share');
  if (shareToken && /^\/api\/games\/[a-f0-9]{24}(?:\/|$)/i.test(path)) headers.set('X-Game-Share-Token', shareToken);
  let response: Response;
  const url = `${API}${path}`;
  try { response=await fetch(url,{...init,headers,credentials:'include'}); }
  catch { throw new Error('Cannot reach the Office Life API. Start the backend and MongoDB, then reload this page.'); }
  if(response.status===204) return undefined as T;
  const data=await response.json().catch(()=>({error:'Unexpected server response.'}));
  if(!response.ok) throw new ApiError(data.error || 'Request failed.', data.code);
  return data as T;
}
export const gameApi={meta:()=>api<{characters:Character[];events:EventDef[];categories:Record<string,string>}>('/api/games/meta'),list:()=>api<{games:GameSave[]}>('/api/games'),get:(id:string)=>api<{game:GameSave}>(`/api/games/${id}`),create:(characterId:string)=>api<{game:GameSave}>('/api/games',{method:'POST',body:JSON.stringify({characterId})}),choose:(id:string,choiceIndex:number)=>api<{game:GameSave;outcome:GameSave['state']['out'];emitted:unknown[]}>(`/api/games/${id}/choice`,{method:'POST',body:JSON.stringify({choiceIndex})}),advance:(id:string)=>api<{game:GameSave;emitted:unknown[]}>(`/api/games/${id}/advance`,{method:'POST'}),resign:(id:string)=>api<{game:GameSave}>(`/api/games/${id}/resign`,{method:'POST'}),
social:(id:string,target:string,action:'chat'|'gossip'|'help'|'compete')=>api<{game:GameSave;result:unknown}>(`/api/games/${id}/social`,{method:'POST',body:JSON.stringify({target,action})}),
finance:(id:string,body:{action:'save'|'withdraw'|'payDebt'|'loan';amount:number}|{action:'purchase';item:string;cost:number})=>api<{game:GameSave}>(`/api/games/${id}/finance`,{method:'POST',body:JSON.stringify(body)}),
analytics:(id:string)=>api<{analytics:{periodWeeks:number;employee:{title:string;department:string;performance:number;stress:number};branch:{sales:number;morale:number;productivity:number;reputation:number;customerRetention:number};people:{headcount:number;averageFriendship:number;averageTrust:number;averageRivalry:number};financials:{income:number;outflow:number;net:number;annualSalary:number};career:{weeksInRole:number;level:number};trend:{cash:number;savings:number;debt:number}}}>(`/api/games/${id}/analytics`)};
export const shareGame=(id:string)=>api<{token:string}>(`/api/games/${id}/share`,{method:'POST'});
