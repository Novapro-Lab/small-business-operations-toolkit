# Customer Request Triage

Review an inbound customer request and decide what is missing, what type it is, and what to do next.

## Usage

```bash
node tools/customer-request-triage/index.js examples/customer-request-quote.json
```

## Programmatic use

```javascript
const { triageCustomerRequest } = require("./index.js");

const result = triageCustomerRequest(requestObject);
```

## Supported request types

- quote
- appointment
- reservation
- order
- support
- general inquiry

## Required fields by type

| Type | Required fields |
|------|-----------------|
| quote | customerName, serviceType, contactEmail, scopeSummary |
| appointment | customerName, contactEmail, preferredDate, serviceType |
| reservation | customerName, contactPhone, date, partySize, serviceType |
| order | customerName, contactEmail, items, deliveryOrPickup |
| support | customerName, contactEmail, issueSummary |
| general inquiry | customerName, contactEmail, message |

## Scoring (transparent)

Completeness score = percentage of required fields present (0 to 100).

Urgency is detected from `urgency` field or keywords in subject/message.

Human review is recommended when urgency is high, fields are missing, the request is support-related, or `requiresHumanReview` is true.

This score is a practical decision aid. It is not a guarantee.

## Output

- `requestCategory`
- `completenessScore`
- `missingFields`
- `urgency`
- `recommendedNextAction`
- `humanReviewNeeded`
- `suggestedResponseMessage`
