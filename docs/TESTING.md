# Manual test checklist

Use a development database and fictional names. Mark results only after observing them.

| Workflow | Expected |
|---|---|
| Open dashboard | Ticket count matches the records; no API error |
| Create a valid ticket | New row appears; total/open count increases |
| Submit missing/short title | Validation prevents invalid save |
| Search by title | Only matching ticket(s) shown |
| Filter by priority/status/category | Matching results and accurate visible count |
| Click ticket title | Issue description and current status displayed |
| Edit ticket and assign team | Edited data saved |
| Change status to Resolved | Status and dashboard update |
| Refresh browser | Data remains saved in MongoDB |
| Cancel deletion | Ticket remains |
| Confirm deletion | Ticket removed; counts update |
| Stop API temporarily then refresh | Error shown, not a fake success |
| Resize to mobile width | Layout usable; table horizontal scroll |

Commands:
- npm test — HTTP API tests using test-only store.
- npm run test:db — real MongoDB CRUD and schema test.
- npm run build — React production build.
