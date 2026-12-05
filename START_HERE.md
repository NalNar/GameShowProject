# Start The Office Life Simulator

## One-time setup

```bash
npm install
npm run setup
npm run db:up
```

`npm run setup` creates `server/.env` with a random local JWT secret and `client/.env.local` with the local proxy configuration. The included Docker Compose file starts MongoDB 7 and keeps data in a named Docker volume.

## Start the game

```bash
npm run dev
```

Open **http://localhost:5173**. The command starts the Express API and Vite frontend together.

## Smoke checks

- API: http://localhost:4000/health
- Web app: http://localhost:5173
- Create an account, choose an employee, and select **Start this career**.
- If the first week is quiet, select **Advance to next week**. The original event system intentionally allows occasional quiet weeks.

## If it still does not load

- `Cannot reach the Office Life API`: the API process is not running or port 4000 is unavailable.
- API starts then exits with a MongoDB connection error: run `npm run db:up`, or set a working Atlas connection string in `server/.env`.
- `Please sign in to continue`: sign in again; the server uses an HttpOnly session cookie.
- In production, configure `VITE_API_URL` on the frontend deployment, `CLIENT_ORIGIN` on the API, and `MONGODB_URI` plus a 32+ character `JWT_SECRET` on the API.

To stop MongoDB: `npm run db:down`.
