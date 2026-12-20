# ResolveIT on Windows

1. Open the repository in VS Code. You’ll need Node.js 22.12 or newer, npm, Git, and MongoDB Community or MongoDB Atlas.
2. Start MongoDB Community. For Atlas, use your own driver connection string and allow your current IP in the Atlas project.
3. In PowerShell, install dependencies and create a local environment file if one does not already exist.

   ```powershell
   npm ci
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

4. The example configuration connects to local MongoDB at `127.0.0.1:27017`. If you use Atlas, set `MONGODB_URI` in your local `.env` and keep that file out of Git.
5. Optionally load six fictional tickets, then start the app.

   ```powershell
   npm run seed
   npm run dev
   ```

6. Open [the dashboard](http://localhost:5173). If PowerShell blocks `npm.ps1`, run the same commands with `npm.cmd`. If port 5173 is busy, check whether ResolveIT is already running before starting another copy.

## Verify the setup

In a separate terminal, run `npm test`, `npm run test:db`, and `npm run build`. The [API demo](resolveit-api-demo.gif) shows the ticket workflow, and the [manual test checklist](TESTING.md) covers the dashboard.
