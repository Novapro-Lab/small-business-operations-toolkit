# Automation Readiness Checker

Evaluate whether a business process is ready for automation.

## Usage

```bash
node tools/automation-readiness-checker/index.js examples/automation-readiness-service-business.json
node tools/automation-readiness-checker/index.js examples/automation-readiness-service-business.json --markdown
```

## Programmatic use

```javascript
const { evaluateAutomationReadiness } = require("./index.js");

const result = evaluateAutomationReadiness(processObject);
```

## Input fields

- `processName`
- `frequency` (daily, weekly, monthly, quarterly, ad_hoc, rare)
- `steps` (array)
- `exceptions` (array)
- `owner`
- `dataSources` (array)
- `approvalRules` (array)
- `customerImpact`
- `revenueImpact`
- `riskLevel` (low, medium, high, critical)
- `currentPainPoints` (array)

## Scoring (transparent)

This score is a practical decision aid. It is not a guarantee.

| Factor | Points |
|--------|--------|
| Owner defined | +15 |
| 3+ steps documented | +15 |
| 1-2 steps | +8 |
| Exceptions documented | +10 |
| Frequency (daily to rare) | +2 to +15 |
| Approval rules | +12 |
| Data sources listed | +10 |
| Customer impact described | +5 |
| Revenue impact described | +5 |
| Pain points listed | +5 |
| Risk penalty (low to critical) | 0 to -25 |

Score is clamped between 0 and 100.

## Levels

- 80-100: High readiness
- 60-79: Moderate readiness
- 40-59: Low readiness
- 0-39: Not ready

## Output

- `readinessScore`
- `readinessLevel` and `readinessLabel`
- `readyToAutomate`
- `humanControlled`
- `blockers`
- `recommendedNextSteps`
- `scoringFactors`
