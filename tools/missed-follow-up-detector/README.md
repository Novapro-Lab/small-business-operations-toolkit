# Missed Follow-Up Detector

Find customer requests or leads that have not received follow-up within a reasonable time.

## Usage

```bash
node tools/missed-follow-up-detector/index.js examples/missed-follow-ups.json
node tools/missed-follow-up-detector/index.js examples/missed-follow-ups.csv
```

## Programmatic use

```javascript
const { detectMissedFollowUps } = require("./index.js");

const result = detectMissedFollowUps({ records, thresholds }, { now: "2026-07-11T16:00:00Z" });
```

## Input

JSON array of records, or an object with `records` and optional `thresholds`.

CSV rows are supported with columns such as `id`, `customer_name`, `type`, `last_contact_at`, `status`.

## Default thresholds (hours)

| Type | Hours |
|------|-------|
| quote | 24 |
| appointment | 12 |
| reservation | 6 |
| order | 4 |
| support | 8 |
| lead | 48 |
| general | 24 |

Override with a `thresholds` object in JSON input.

## Risk levels

Risk is based on how far past the threshold the record is:

- **high**: 3x threshold or more (or missing last contact date)
- **medium**: 1.5x threshold or more
- **low**: past threshold but below medium cutoff

Results are sorted by risk (highest first).

## Output

- `summary` (counts)
- `overdueRecords` (sorted by risk)
- Each record includes hours since last contact and recommended action

Follow-up thresholds are configurable defaults. Review results before acting.
