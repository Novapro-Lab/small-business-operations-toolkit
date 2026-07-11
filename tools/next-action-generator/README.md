# Next Action Generator

Generate a practical next action for a customer request or operational record using transparent rules.

## Usage

```bash
node tools/next-action-generator/index.js examples/next-action-request.json
```

## Programmatic use

```javascript
const { generateNextAction } = require("./index.js");

const result = generateNextAction(recordObject);
```

## Input fields

- `status` (open, overdue, stalled, closed)
- `type` or `requestType`
- `urgency`
- `missingFields` (array)
- `requiresApproval`
- `customerName`
- `amount` (high-value records flag approval)

## Rules (transparent)

Rules are evaluated in order:

1. Missing fields → request details from customer
2. Overdue or stalled → contact customer today
3. Open quote with complete data → prepare quote draft (approval needed)
4. Support → assign owner
5. Reservation or appointment → confirm availability
6. Closed → no action
7. Default → send acknowledgment

Records with `amount` over 5000 flag approval and higher risk.

This recommendation uses transparent rules. It is not a guarantee.

## Output

- `recommendedNextAction`
- `reason`
- `suggestedMessage`
- `approvalNeeded`
- `riskLevel`
- `statusLabel`
