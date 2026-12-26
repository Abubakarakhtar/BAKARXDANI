# BAKAR X DANI MD BOT — Railway + Vercel Deployment

## Architecture
- Railway runs `server.js` as a persistent Node.js service. This process maintains the Baileys WhatsApp WebSocket connection.
- Vercel hosts only the static dashboard from `public/`.
- WhatsApp credentials MUST live on a Railway Volume. Do not store session files in GitHub or Vercel.

## A. Prepare GitHub
1. Create a private GitHub repository, for example `bakar-x-dani-md-bot`.
2. Extract this ZIP and upload the project files and folders to the repository root. Do not upload `node_modules`, `.env`, or any `sessions` folder.
3. Confirm `package.json`, `server.js`, `railway.json`, `vercel.json`, and `public/` are at the repository root.

## B. Deploy the backend on Railway
1. In Railway, create a project → Deploy from GitHub Repo → select the repository.
2. Add a Railway Volume to the service. Set its mount path to `/data`.
3. Add these service variables:
   - `BOT_NAME` = `BAKAR X DANI MD BOT`
   - `OWNER_NAME` = `BAKAR X DANI`
   - `DEV` = `BAKAR X DANI`
   - `PREFIX` = `.`
   - `DATA_DIR` = `/data`
   - `AUTH_DIR` = `/data/sessions`
   - `FRONTEND_URL` = `*` temporarily; replace this with the exact Vercel origin after frontend deployment, e.g. `https://your-project.vercel.app`
   - `OWNER_NUMBER` = your own WhatsApp number with country code, digits only (if required by owner-only commands)
4. Railway supplies `PORT` automatically. Do not hard-code it.
5. Deploy. Generate a Railway public domain in the service Networking settings.
6. Open `https://YOUR-RAILWAY-DOMAIN/health`. It must return JSON containing `"ok":true`.
7. Check Railway deployment logs. If the service restarts or `/health` fails, fix that before pairing.

## C. Deploy the dashboard on Vercel
1. Import the same GitHub repository into Vercel.
2. Set the Root Directory to the repository root.
3. Set Output Directory to `public`. No build command is required.
4. In `public/config.js`, set the backend URL (no trailing slash):

   `window.BAKAR_BOT_API_URL = "https://YOUR-RAILWAY-DOMAIN";`

5. Commit the change and redeploy Vercel.
6. In Railway, change `FRONTEND_URL` from `*` to the exact Vercel origin, e.g. `https://your-project.vercel.app`, then redeploy the Railway service.

## D. Pair WhatsApp
1. Open the Vercel dashboard.
2. Enter the WhatsApp phone number in international format, digits only. Pakistan example: `923001234567`.
3. Request the pairing code.
4. On the phone: WhatsApp → Settings → Linked Devices → Link a Device → Link with phone number instead. Enter the temporary numeric code shown by WhatsApp.
5. Keep the Railway service running. On restart, the bot reads the linked credentials from `/data/sessions` and reconnects.

`BAKR DANI` is the bot's display label, not a valid WhatsApp credential. WhatsApp generates a temporary numeric pairing code. It cannot be forced to stay the same. Once linked, do not request another pairing code unless you intentionally unlink and pair again.

## E. Important checks
- Railway Volume is mounted at `/data` and `DATA_DIR`/`AUTH_DIR` point to it.
- Railway `/health` returns `ok: true`.
- Vercel `public/config.js` contains the Railway domain.
- Railway `FRONTEND_URL` matches the exact Vercel origin.
- Test pairing, then send a simple bot command using the configured prefix (default `.`).
- A green `/health` response only proves the HTTP server is running; it does not prove WhatsApp is connected. Confirm `WhatsApp connected` in Railway logs and test a WhatsApp command.

## Security
- Never commit `.env`, WhatsApp session folders, or credentials to GitHub.
- Keep the GitHub repository private.
- Never share Railway variables, session files, pairing codes, or QR credentials publicly.
- Anyone with the WhatsApp session files may control the linked bot account.

## Troubleshooting
- `Failed to generate pairing code`: check Railway logs, phone number format, network access, and that the number is not already linked/saved in this backend.
- `CORS`/network error on dashboard: check `public/config.js`, Railway public domain, and `FRONTEND_URL`.
- Bot disconnects after deploy/restart: confirm the Railway Volume is mounted at `/data` and `AUTH_DIR=/data/sessions`.
- `/health` fails: inspect Railway build/runtime logs and confirm `npm start` is used.
