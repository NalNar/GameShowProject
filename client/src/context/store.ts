import { create } from 'zustand';
import type { GameSave } from '../lib/types';
interface Store { game:GameSave|null; setGame:(g:GameSave|null)=>void }
export const useAppStore=create<Store>((set)=>({game:null,setGame:(game)=>set({game})}));
