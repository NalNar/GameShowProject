import { Router } from 'express';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { CHARACTERS, EVENTS, CATEGORY_LABELS, GameStateSchema, advanceWeek, chooseOption, defaultContent, findEvent, newGame, resign, interact, transferSavings, withdrawSavings, payDebt, takeLoan, purchase, companyAnalytics } from '@office/engine';
import { GameSave } from '../models/GameSave.js';
import { attachGameIdentity } from '../middleware/auth.js';
import type { Request } from 'express';

export const gamesRouter = Router();
gamesRouter.use(attachGameIdentity);
const ownerScope = (req: Request) => {
  if (req.userId) return { userId: req.userId };
  if (req.guestId) return { guestId: req.guestId };
  throw new Error('Game request is missing its owner identity.');
};
const shareTokenFor = (req: Request) => {
  const token = req.header('x-game-share-token');
  return token?.length === 43 ? token : undefined;
};
const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
const owned = async (id: string, owner: ReturnType<typeof ownerScope>, shareToken?: string) => {
  const save = await GameSave.findOne({ _id: id, ...owner, archived: false });
  if (save || !shareToken) return save;
  return GameSave.findOne({ _id: id, shareTokenHash: tokenHash(shareToken), archived: false });
};
const findAccessible = (id: string, req: Request) => owned(id, ownerScope(req), shareTokenFor(req));
const idParam = z.string().regex(/^[a-f0-9]{24}$/i);

// Static content is safe to expose; mutable game state always comes from the engine on the server.
gamesRouter.get('/meta', (_req, res) => res.json({ characters: CHARACTERS, events: EVENTS, categories: CATEGORY_LABELS }));

gamesRouter.get('/', async (req, res, next) => {
  try {
    const saves = await GameSave.find({ ...ownerScope(req), archived: false }).sort({ updatedAt: -1 }).select('characterId characterName state.wk state.title state.money state.over label updatedAt');
    res.json({ games: saves });
  } catch (e) { next(e); }
});

gamesRouter.post('/', async (req, res, next) => {
  try {
    const body = z.object({ characterId: z.string().min(1), seed: z.string().max(100).optional(), label: z.string().trim().max(80).optional() }).parse(req.body);
    const result = newGame(body.characterId, body.seed || randomUUID(), defaultContent);
    const character = CHARACTERS.find(c => c.id === body.characterId)!;
    const save = await GameSave.create({ ...ownerScope(req), characterId: character.id, characterName: character.n, state: result.state, emitted: result.emitted, timeline: [{ wk: 0, kind: 'career', title: `Started as ${character.t}`, detail: 'Your first day at the Scranton branch.' }], label: body.label || `${character.n}'s Scranton story` });
    res.status(201).json({ game: save });
  } catch (e) { next(e); }
});

gamesRouter.get('/:id', async (req, res, next) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({ error: 'Invalid save ID.' });
    const save = await findAccessible(req.params.id, req);
    if (!save) return res.status(404).json({ error: 'Game save not found or share link is invalid.', code: 'SAVE_NOT_FOUND' });
    const state = GameStateSchema.parse(save.state);
    res.json({ game: { ...save.toObject(), state } });
  } catch (e) { next(e); }
});

gamesRouter.post('/:id/share', async (req, res, next) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({ error: 'Invalid save ID.' });
    const save = await owned(req.params.id, ownerScope(req));
    if (!save) return res.status(404).json({ error: 'Game save not found.' });
    const token = randomBytes(32).toString('base64url');
    save.shareTokenHash = tokenHash(token);
    await save.save();
    res.json({ token });
  } catch (e) { next(e); }
});

gamesRouter.post('/:id/choice', async (req, res, next) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({ error: 'Invalid save ID.' });
    const { choiceIndex } = z.object({ choiceIndex: z.number().int().min(0).max(20) }).parse(req.body);
    const save = await findAccessible(req.params.id, req);
    if (!save) return res.status(404).json({ error: 'Game save not found.' });
    const before = GameStateSchema.parse(save.state);
    const event = before.ev ? findEvent(defaultContent, before.ev.id) : undefined;
    const choice = event?.ch[choiceIndex];
    const result = chooseOption(before, choiceIndex, defaultContent);
    save.state = result.state; save.emitted = [...(save.emitted || []), ...result.emitted];
    save.timeline = [...(save.timeline || []), { wk: before.wk, kind: 'decision', title: event?.title || 'Workplace decision', choice: choice?.t || 'Choice', detail: result.outcome.o }];
    await save.save();
    res.json({ game: save, outcome: result.outcome, emitted: result.emitted });
  } catch (e) { next(e); }
});

gamesRouter.post('/:id/advance', async (req, res, next) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({ error: 'Invalid save ID.' });
    const save = await findAccessible(req.params.id, req);
    if (!save) return res.status(404).json({ error: 'Game save not found.' });
    const result = advanceWeek(GameStateSchema.parse(save.state), defaultContent);
    save.state = result.state; save.emitted = [...(save.emitted || []), ...result.emitted];
    save.timeline = [...(save.timeline || []), { wk: result.state.wk, kind: 'week', title: `Week ${result.state.wk + 1}`, detail: result.state.over ? `Employment ended: ${result.state.over}.` : 'A new work week began.' }];
    await save.save();
    res.json({ game: save, emitted: result.emitted });
  } catch (e) { next(e); }
});

gamesRouter.post('/:id/resign', async (req, res, next) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({ error: 'Invalid save ID.' });
    const save = await owned(req.params.id, ownerScope(req));
    if (!save) return res.status(404).json({ error: 'Game save not found.' });
    const result = resign(GameStateSchema.parse(save.state));
    save.state = result.state; save.emitted = [...(save.emitted || []), ...result.emitted];
    save.timeline = [...(save.timeline || []), { wk: result.state.wk, kind: 'career', title: 'Resigned from Dunder Mifflin', detail: 'You chose to close this chapter.' }];
    await save.save();
    res.json({ game: save, emitted: result.emitted });
  } catch (e) { next(e); }
});

const mutateState = async (req:any,res:any,next:any,fn:(state:any,emit:any[])=>any) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({error:'Invalid save ID.'});
    const save=await findAccessible(req.params.id,req); if(!save) return res.status(404).json({error:'Game save not found.'});
    const state=GameStateSchema.parse(save.state), emitted:any[]=[];
    const result=fn(state,emitted);
    save.state=state; save.emitted=[...(save.emitted||[]),...emitted];
    save.timeline=[...(save.timeline||[]),{wk:state.wk,kind:'system',title:'Work and life update',detail:typeof result==='string'?result:'A personal or workplace action was recorded.'}];
    await save.save(); res.json({game:save,result,emitted});
  } catch(e){next(e);}
};
gamesRouter.post('/:id/social', (req,res,next)=> {
  const body=z.object({target:z.string().min(1),action:z.enum(['chat','gossip','help','compete'])}).parse(req.body);
  return mutateState(req,res,next,(s,e)=>interact(s,body.target,body.action,e));
});
gamesRouter.post('/:id/finance', (req,res,next)=> {
  const body=z.discriminatedUnion('action',[
    z.object({action:z.literal('save'),amount:z.number().int().positive()}),
    z.object({action:z.literal('withdraw'),amount:z.number().int().positive()}),
    z.object({action:z.literal('payDebt'),amount:z.number().int().positive()}),
    z.object({action:z.literal('loan'),amount:z.number().int().positive()}),
    z.object({action:z.literal('purchase'),item:z.string().trim().min(1).max(70),cost:z.number().int().positive()})
  ]).parse(req.body);
  return mutateState(req,res,next,(s,e)=>{if(body.action==='save')transferSavings(s,body.amount,e);else if(body.action==='withdraw')withdrawSavings(s,body.amount,e);else if(body.action==='payDebt')payDebt(s,body.amount,e);else if(body.action==='loan')takeLoan(s,body.amount,e);else purchase(s,body.item,body.cost,e);return 'Financial action completed.';});
});
gamesRouter.get('/:id/analytics',async(req,res,next)=>{
  try {if(!idParam.safeParse(req.params.id).success)return res.status(400).json({error:'Invalid save ID.'});const save=await findAccessible(req.params.id,req);if(!save)return res.status(404).json({error:'Game save not found.'});res.json({analytics:companyAnalytics(GameStateSchema.parse(save.state))});}catch(e){next(e);}
});

gamesRouter.delete('/:id', async (req, res, next) => {
  try {
    if (!idParam.safeParse(req.params.id).success) return res.status(400).json({ error: 'Invalid save ID.' });
    const save = await owned(req.params.id, ownerScope(req));
    if (!save) return res.status(404).json({ error: 'Game save not found.' });
    save.archived = true; await save.save(); res.status(204).end();
  } catch (e) { next(e); }
});
