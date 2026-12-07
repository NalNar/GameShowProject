# The Office: Corporate Life Simulator

Mobile-first full-stack migration of the original Base44/legacy prototype. The Stage 1 TypeScript game engine and its source data/tests are preserved under `packages/engine`.

## Current implementation

- `packages/engine`: original deterministic game engine, extracted character/event content, Zod schemas, parity tests.
- `server`: Express + TypeScript API, MongoDB/Mongoose persistence, browser-bound guest saves (no account required), legacy account-session support, ownership checks, and server-authoritative game actions.
- `client`: React + Vite + TypeScript mobile-first experience with character selection, event decisions, desk dashboard, career, people, finances, profile, history, company, settings, saved games, and replaceable artwork placeholders.

## Requirements

- Node.js 20+
- npm 10+
- MongoDB local instance or MongoDB Atlas database

## Local setup (recommended)

Requirements: Node.js 20+, npm 10+, and Docker Desktop (for the included local MongoDB service).

1. Install workspace dependencies once:
   ```bash
   npm install
   ```
2. Generate a local server secret and environment files:
   ```bash
   npm run setup
   ```
3. Start the local MongoDB database:
   ```bash
   npm run db:up
   ```
4. Start both the API and web client together:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:5173`.

The web client runs on port `5173`; the API runs on port `4000`. Vite proxies `/api` and `/health` to the API, so no `VITE_API_URL` is required for local development. The API accepts both `http://localhost:5173` and `http://127.0.0.1:5173` by default. Check `http://localhost:4000/health` if the roster or game save does not load.

To stop the local database, run `npm run db:down`. The MongoDB data is stored in the Docker volume `office_life_mongo_data` and remains available between restarts.

### If you already use MongoDB Atlas

Skip `npm run db:up`. Set `MONGODB_URI` in `server/.env` to your Atlas connection string, and keep `npm run dev` for the API and frontend. Ensure your Atlas network access rules allow the machine running the API.

## Tests and builds

```bash
npm test
npm run build
```

The existing engine suite includes content validation, deterministic behaviour, engine rules, long-run simulations, and a differential parity check against `legacy/office-life-sim.html`. Dependency installation could not be completed in the build environment (packages were not available in the local npm cache), so tests and full TypeScript builds have not yet been executed here. Run these commands after `npm install` in a network-enabled environment.

## Deployment: one Vercel project with Vercel Services

The root `vercel.json` defines two services deployed together under one Vercel project and one domain:
- `frontend`: Vite + React, rooted at `client/`.
- `backend`: Express + TypeScript, rooted at the repository root (`.`) with `server/src/index.ts` as its entrypoint. The backend service deliberately uses the repository root because the server imports the shared `@office/engine` npm workspace package from `packages/engine/`.

Routing is defined in the root configuration:
- `/api` and `/api/*` route to the backend.
- `/health` and `/health/*` route to the backend.
- All other paths route to the frontend. The frontend service has its own SPA fallback to `/index.html`.

The root `package.json` has a `prepare` script that builds `@office/engine` after the workspace dependencies are installed. This ensures its `dist/` entrypoint exists when the Express service bundles the server.

### Vercel project settings

1. Use the Git repository `NalNar/GameShowProject`.
2. Set the Vercel project's **Root Directory** to the repository root (`./` or blank). Do not set it to `server/` or `client/`.
3. Set **Framework Preset** to **Services** in the Vercel project settings. Services is in Beta and requires both this setting and the root `vercel.json` `services` block.
4. Do not enter the old Render build/start commands. The Services configuration defines each service and the root workspace install prepares the shared engine.
5. Add these environment variables to the Vercel project for Production and Preview:
   - `MONGODB_URI`: MongoDB Atlas connection string.
   - `JWT_SECRET`: random secret of at least 32 characters.
   - `NODE_ENV`: `production`.
   - `CLIENT_ORIGIN`: optional comma-separated trusted external origins. Same-origin frontend requests are allowed without this variable.
6. `VITE_API_URL` is not required. The frontend calls relative `/api/*` paths on the shared Vercel domain.
7. Deploy after merging the Vercel Services configuration. Test `/health`, then `/health/db`, then start a guest career and reload it.

### Serverless backend

`server/src/index.ts` exports the Express app rather than opening a permanent listener. MongoDB connects lazily on the first API/database-health request and the Mongoose connection is reused across warm serverless invocations. `server/src/dev.ts` remains the local development entrypoint.

MongoDB Atlas remains the persistent database; Vercel Services host the frontend and backend, not the database itself.


## Scope still to complete before calling this production-ready

- Production readiness still requires a complete build/test pass, browser end-to-end coverage, and real deployment configuration.
- The environment/event asset paths are reserved in the manifest; only character portraits currently load external local artwork, with branded fallback placeholders.
- Automated API guest-ownership tests and browser end-to-end tests still need to be added.
- Production deployment has not been performed; real MongoDB Atlas credentials, deployment origins, and licensed assets must be supplied.

## Important implementation notes

- The game engine is authoritative: clients submit a choice index or request a week advance; the API validates and executes the action through `@office/engine` before saving.
- Saves are private to their creating browser/account by default. Owners can create a share link from game Settings; anyone with that unguessable link can view and play the save, but cannot resign or delete it. Creating a replacement link invalidates the previous one.
- Share links are bearer links: anyone who receives the link can access the save. Share tokens are stored as hashes and are sent to the API in a request header.
- Existing account sessions can still access their account-owned saves, but registration and sign-in are not required to play.
- The expanded social, finance, and branch-indicator systems are available in this build; multi-company operations and full management-level simulation remain future work.


## Expanded simulation systems (December 2026)

The engine now tracks independent friendship, trust, and rivalry values for each colleague. The People screen exposes four deliberate actions: chat, gossip, help, and compete. Each action updates relationship dimensions, player reputation/stress, interaction count, and the relationship event ledger. These actions are validated and applied on the server.

The Money screen now supports:
- Cash-to-savings transfers and withdrawals.
- Personal loans ($100–$25,000) with weekly interest accrual.
- Debt repayments.
- Purchases from a small in-game catalogue.
- Transaction and purchase history, savings/debt balances, and net worth.

The Company screen now displays simulated branch indicators for sales, morale, productivity, reputation, and customer retention. These evolve weekly from the player's simulated performance, energy, stress, and happiness. It also shows relationship averages and a recent-period financial pulse. These are game indicators derived from an individual save, not audited or shared company-wide accounts.

### New authenticated game endpoints

- `POST /api/games/:id/social` — `{ "target": "pam", "action": "chat|gossip|help|compete" }`
- `POST /api/games/:id/finance` — `{ "action": "save|withdraw|payDebt|loan", "amount": 250 }`
- `POST /api/games/:id/finance` — `{ "action": "purchase", "item": "Coffee run", "cost": 18 }`
- `GET /api/games/:id/analytics` — derived company, people, career, and financial indicators.

All endpoints require the authenticated owner of the save. The engine remains authoritative; the client submits intentions and displays the returned state. Older saves remain parseable because the added state fields are optional and initialized when needed. Missing empty flag and event-seen maps are restored when saves are read, and empty objects are preserved on future writes.

### Verification note

Automated engine tests were added in `packages/engine/test/systems.test.ts`. Dependency installation was attempted in this environment but did not complete, so TypeScript compilation and the test suite still need to be run after `npm install` in a network-enabled development environment.


## Gameplay startup troubleshooting

The previous expanded build referenced new `EngineError` codes that were missing from the engine's error-code union. That caused the TypeScript engine build to stop, which in turn prevented the API from launching. Those codes are now declared and the engine gameplay modules have passed a direct TypeScript check.

If the browser opens but the employee roster or game does not load:
1. Open `http://localhost:4000/health`. It should return `{ "status": "ok", "service": "office-life-api" }`.
2. If the API is not reachable, make sure Docker MongoDB is running (`npm run db:up`) and both services were started with `npm run dev`.
3. Check the terminal labelled API for database connection or TypeScript errors.
4. For deployment, set `VITE_API_URL` to the Render API origin and `CLIENT_ORIGIN` to the exact deployed frontend origin.

A quiet week is a game event-roll outcome, not a failed save. After a choice, the game immediately selects another eligible event without advancing the calendar, so multiple events can occur in one week. If no event is available, the Desk screen shows the `Advance to next week` action.
