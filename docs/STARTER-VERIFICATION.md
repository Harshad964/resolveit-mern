# Development verification

| Check | Result |
|---|---|
| npm ci/install | Dependencies installed in development workspace |
| npm run build | Passed |
| npm test | 6 of 6 API test groups passed with an in-memory test store |
| Dashboard and API served locally | HTTP 200 for the dashboard, database health, and ticket queue |
| npm run test:db | Passed against local MongoDB Community 8.3.2 in a temporary database |
| API workflow | Created a ticket, changed its status, reconnected to MongoDB, checked persistence, and deleted the ticket. |
| Project screenshots | [ResolveIT dashboard and MongoDB Atlas cluster](../README.md#screenshots) |
| Interactive browser walkthrough | [Manual checklist](TESTING.md) available for the dashboard |
