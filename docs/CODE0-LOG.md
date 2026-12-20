# Code0 activity log — complete before submission

No Code0 use is claimed yet. Use the actual Code0 VS Code extension (publisher Frigga), check its output independently, and record truthful results. Save screenshots of the extension's responses if useful; do not reveal secrets.

1. Open the project folder in VS Code and install `frigga.code0`.
2. Open Code0, configure an available AI provider and use the project as context. Never paste database credentials.
3. Run any 3–5 of these tasks. Review and explain the suggestions before accepting changes. Use Git diff and rerun tests.

| Suggested task | Prompt to paste | Independent verification |
|---|---|---|
| Architecture | Explain the React-to-Express-to-Mongoose flow in this repository. Identify one maintainability improvement. | Trace the imports and request route yourself. |
| Validation | Review server/lib/ticket.js and API route validation. Suggest a missing edge-case test. | Add/review test and run npm test. |
| React UI | Review src/components/TicketDialog.jsx for user input, save errors and form accessibility. Identify a small improvement. | Create an invalid ticket and then a valid one; verify keyboard focus. |
| Database | Explain the schema and data operations in server/models/Ticket.js and server/lib/mongoStore.js. Review update validation. | Run npm run test:db against your development DB. |
| Testing | Analyze the test cases in server/tests/api.test.js. Propose one important test not already covered. | Test and understand the scenario and result. |

## Actual activity records (fill in after performing them)
For each task record:
- Date and task:
- Actual Code0 prompt:
- Code0 suggestion / assistance:
- What I independently verified (commands + observed results):
- Change accepted/rejected and why:
- Final outcome:

Repeat for 3–5 activities. Put a short summary of the actual activities in the README's AI Development Experience section before submission. Do not copy suggestions as completed work.
