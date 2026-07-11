# Process Clarity Scorecard

Score how clearly a business process is defined before automation.

## Usage

```bash
node tools/process-clarity-scorecard/index.js examples/process-clarity.json
node tools/process-clarity-scorecard/index.js examples/process-clarity.json --markdown
```

## Programmatic use

```javascript
const { scoreProcessClarity } = require("./index.js");

const result = scoreProcessClarity(processObject);
```

## Input fields

- `processName`
- `owner`
- `steps` (array)
- `handoffs` (array)
- `approvalRules` (array)
- `exceptions` (array)
- `definitionOfDone`
- `systemsUsed` (array)
- `dataNeeded` (array)

## Scoring (transparent)

This score is a practical decision aid. It is not a guarantee.

| Factor | Points |
|--------|--------|
| Process name | +8 |
| Owner defined | +15 |
| 4+ steps | +20 |
| 2-3 steps | +10 |
| Handoffs listed | +12 |
| Approval rules | +12 |
| Exceptions documented | +10 |
| Definition of done | +10 |
| Systems used | +8 |
| Required data listed | +7 |

Score is clamped between 0 and 100.

## Output

- `clarityScore`
- `weakAreas`
- `ownershipIssues`
- `missingRules`
- `unclearHandoffs`
- `documentationGaps`
- `recommendedDocumentationTasks`
