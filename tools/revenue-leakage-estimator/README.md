# Revenue Leakage Estimator

Estimate possible revenue leakage from delayed follow-up, incomplete records, or stalled opportunities.

## Usage

```bash
node tools/revenue-leakage-estimator/index.js examples/revenue-leakage-basic.json
node tools/revenue-leakage-estimator/index.js examples/revenue-leakage-basic.json --markdown
```

## Programmatic use

```javascript
const { estimateRevenueLeakage } = require("./index.js");

const result = estimateRevenueLeakage(businessObject);
```

## Input

- `assumptions.averageDealValue`
- `assumptions.conversionRate`
- `records` or `opportunities` array
- optional `thresholds` for follow-up detection
- optional `manualLeakageEstimate` adjustment

## How estimates are calculated

These figures are estimates for planning purposes. They are not financial guarantees.

1. Count overdue records using the missed follow-up detector
2. Count records missing `customerName` or `contactEmail`
3. Count records with status `delayed` or stage `stalled`
4. Expected estimate = `(overdue + incomplete + delayed) × averageDealValue × conversionRate + manualAdjustment`
5. Low = expected × 0.6, High = expected × 1.4

## Output

- `estimates.low`, `estimates.expected`, `estimates.high`
- `leakageDrivers`
- `assumptionsUsed`
- `recommendedFixes`
