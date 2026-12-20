# ResolveIT - IT Support Ticket Management

ResolveIT is a small MERN application for a support team to register technical issues, assign work, and track resolution. It replaces a scattered list of complaints with a central ticket queue.

## Features
- Create, view, edit and delete support tickets.
- Record requester, description, category, priority, assigned team and status.
- Filter by status, priority and category; search by title, requester or ticket ID.
- Dashboard counts for all, open, in-progress and resolved tickets.
- MongoDB data persistence, backend validation and clear error messages.
- Responsive dashboard, accessible form controls and deletion confirmation.

## Technology
React + Vite (frontend), Node.js + Express (REST API), MongoDB + Mongoose (database), JavaScript, CSS and Node's built-in test runner.

## Architecture

```mermaid
flowchart LR
  React[React dashboard] -->|HTTP JSON| Express[Express API]
  Express --> Validate[Request validation]
  Validate --> Store[Mongoose data access]
  Store --> Mongo[(MongoDB)]
```

```text
src/                        React views, dialog, API client and CSS
server/
  index.js                  Connect to MongoDB and start API
  app.js                    Express middleware and error handling
  routes/tickets.js          REST routes
  models/Ticket.js           Database schema
  lib/ticket.js              Validation and allowed values
  lib/mongoStore.js          Persistence operations
  tests/                    Automated API and MongoDB integration tests
  seed.js                   Optional fictional demo records
docs/                       API demo, AI log and test checklist
```

## Local installation (Windows or other platforms)

Requires Node.js **22.12+ or 24 LTS**, npm, Git, and a running MongoDB Community server or a MongoDB Atlas cluster.

1. Clone/download this repository, then open its root folder in VS Code.
2. Open Terminal and run:

```powershell
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

   On macOS/Linux use `cp .env.example .env` instead. If using PowerShell and scripts are restricted, use the Command Prompt terminal or `npm.cmd`.

3. Open the local `.env` file. Set `MONGODB_URI` to your own Atlas driver connection string and database name, such as `mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER/resolveit?retryWrites=true&w=majority`. Alternatively, use `mongodb://127.0.0.1:27017/resolveit` with a running local MongoDB server.
   - Atlas: create a free cluster, database user and network IP access rule for your current IP, then copy the connection string from Connect → Drivers.
   - Replace placeholders, URL-encode reserved characters in your password if needed. **Do not commit your .env or expose credentials in screenshots.**
   - Keep PORT at 5000 for the development proxy.

4. Optional: populate an empty database with six fictional demonstration tickets.

```bash
npm run seed
```

5. Start both frontend and API.

```bash
npm run dev
```

Open http://localhost:5173. The API listens at http://127.0.0.1:5000/api/health. Press Ctrl+C to stop.

For a production-style local build:

```bash
npm run build
npm start
```

Open http://localhost:5000.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Database readiness |
| GET | /api/tickets | List tickets |
| POST | /api/tickets | Create (201) |
| GET | /api/tickets/:id | View one ticket |
| PATCH | /api/tickets/:id | Update permitted fields |
| DELETE | /api/tickets/:id | Delete (204) |

Example JSON for POST:

```json
{
  "title": "VPN connection fails",
  "description": "Unable to access the internal network using VPN.",
  "requester": "Demo Employee",
  "assignee": "Network team",
  "category": "Network",
  "priority": "High",
  "status": "Open"
}
```

Errors: invalid data/ID (400), missing records (404), database unavailable (503), and unexpected failure (500). Server validation rejects inappropriate field types and allowed-value violations.

## Testing

```bash
npm test
npm run build
npm run test:db
```

Verified on Windows with local MongoDB Community 8.3.2. All six API tests and the MongoDB integration test passed, and the React production build succeeded.

The API suite uses an in-memory store to exercise the Express routes. The MongoDB integration suite uses a temporary database and removes it after the test. Use a development MongoDB instance for both seeding and integration tests. See the [browser walkthrough](docs/TESTING.md) for manual checks.

## Demonstration

This short API demo uses verified Express responses from a temporary local MongoDB database. It shows a real ticket being created, updated, retrieved after reconnecting to MongoDB, and deleted.

![ResolveIT API demonstration showing database health, ticket creation, status update, persistence, and deletion](docs/resolveit-api-demo.gif)

To try the same workflow in the dashboard, click **New ticket**, enter a fictional issue, then click its title in the queue. Change its status to **In Progress**, refresh to confirm it was saved, and delete the demo ticket when finished.

## AI development experience

ChatGPT/Codex assisted with the initial scaffold, Windows development setup, and test verification. The [Code0 activity log](docs/CODE0-LOG.md) records the steps for documenting Code0 prompts, responses, independent checks, and outcomes. Code0 is installed in VS Code. Session outcomes are pending documentation.

## Known limitations

This is a single-workspace assessment MVP for local demonstration, intentionally without authentication, role-based authorization, attachments, pagination or real-time notifications. The REST endpoints should not be exposed to untrusted users as-is. Filters run in the browser and the app loads the full ticket list, suitable for small demo datasets. There is no automatic assignment. Use fictional ticket data.
