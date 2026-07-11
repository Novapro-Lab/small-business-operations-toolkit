# Small Business Operations Toolkit

![Company](https://img.shields.io/badge/company-Novapro%20Lab-blue)
![Focus](https://img.shields.io/badge/focus-Small%20Business%20Operations-green)
![License](https://img.shields.io/badge/license-MIT-lightgrey)
![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen)
![Privacy](https://img.shields.io/badge/privacy-local%20first-success)
![Runtime](https://img.shields.io/badge/runtime-Node.js%2018%2B-informational)

Small Business Operations Toolkit is a local-first set of practical command-line tools and templates that help small businesses understand workflows, detect operational gaps, improve follow-up, and prepare for better automation decisions.

Built by [Novapro Lab](https://github.com/Novapro-Lab). This is an open source educational project, not a SaaS product, CRM, AI agent, or automation platform.

## Who this helps

- Small business owners reviewing daily operations
- Office managers improving intake and follow-up
- Consultants running workflow workshops
- Developers embedding lightweight operational checks in scripts

## Why local-first

Your customer lists, quotes, and process notes stay on your machine. There are no API keys, no cloud uploads, no telemetry, and no npm dependencies to install.

## Tools included

| Tool | Purpose |
|------|---------|
| [automation-readiness-checker](tools/automation-readiness-checker/) | Score whether a process is ready for automation |
| [customer-request-triage](tools/customer-request-triage/) | Classify requests and find missing intake fields |
| [missed-follow-up-detector](tools/missed-follow-up-detector/) | Find overdue leads and requests |
| [revenue-leakage-estimator](tools/revenue-leakage-estimator/) | Estimate possible revenue leakage (not a financial guarantee) |
| [process-clarity-scorecard](tools/process-clarity-scorecard/) | Score process documentation quality |
| [next-action-generator](tools/next-action-generator/) | Suggest the next operational action for a record |

## Quick start

Requires Node.js 18 or later. No `npm install` needed.

```bash
git clone https://github.com/Novapro-Lab/small-business-operations-toolkit.git
cd small-business-operations-toolkit
npm test
npm run examples
```

Run a single tool:

```bash
node tools/automation-readiness-checker/index.js examples/automation-readiness-service-business.json --markdown
node tools/customer-request-triage/index.js examples/customer-request-quote.json
node tools/missed-follow-up-detector/index.js examples/missed-follow-ups.json
node tools/revenue-leakage-estimator/index.js examples/revenue-leakage-basic.json --markdown
node tools/process-clarity-scorecard/index.js examples/process-clarity.json
node tools/next-action-generator/index.js examples/next-action-request.json
```

## Examples

Fictional sample data lives in [`examples/`](examples/):

- Service business quote workflow readiness
- Quote and reservation customer requests
- Missed follow-ups (JSON and CSV)
- Revenue leakage assumptions
- Process clarity scorecard input
- Next action for an open quote record

## Templates and docs

- [`templates/`](templates/) — process maps, intake forms, follow-up policy, workshop checklist
- [`docs/privacy-first-principles.md`](docs/privacy-first-principles.md)
- [`docs/responsible-automation.md`](docs/responsible-automation.md)
- [`docs/when-not-to-automate.md`](docs/when-not-to-automate.md)
- [`docs/how-to-use-with-spreadsheets.md`](docs/how-to-use-with-spreadsheets.md)

## Privacy principles

All tools run locally. Review sensitive data before use. Examples use fictional business names and scenarios. See [privacy-first principles](docs/privacy-first-principles.md) for details.

## Responsible automation

Automate stable, well-owned processes. Keep pricing exceptions, refunds, legal commitments, and sensitive customer messages under human review. See [responsible automation](docs/responsible-automation.md) and [when not to automate](docs/when-not-to-automate.md).

## What this is not

This toolkit does **not** include:

- AI agents or autonomous sales execution
- CRM runtime, dashboards, authentication, or billing
- Provider integrations or OpenAI API calls
- Proprietary scoring models or product-specific logic from Novapro Lab commercial products

Scores and recommendations are transparent decision aids, not guarantees.

## Contributing

Contributions are welcome. Please keep changes dependency-free, local-first, and focused on practical small business operations.

1. Fork the repository
2. Create a feature branch
3. Add or update tests for behavior changes
4. Run `npm test` and `npm run examples`
5. Open a pull request with a clear description

## License

MIT License. See [LICENSE](LICENSE).

## Disclaimer

This toolkit provides operational planning utilities. It does not provide legal, financial, or professional business advice. Adapt outputs to your context and consult qualified professionals when needed.
