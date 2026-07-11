# How to Use With Spreadsheets

Many small businesses track leads, quotes, and follow-ups in spreadsheets. This toolkit can work with exported data.

## Export to CSV

1. Open your spreadsheet in Excel, Google Sheets, or LibreOffice.
2. Export or download as CSV.
3. Keep column names simple, for example:
   - `id`
   - `customer_name`
   - `type`
   - `last_contact_at`
   - `status`

## Run the missed follow-up detector

```bash
node tools/missed-follow-up-detector/index.js examples/missed-follow-ups.csv
```

## Review output manually

- Confirm dates use a consistent format (ISO 8601 works well).
- Adjust thresholds in JSON input when you need stricter follow-up rules.
- Treat results as a review list, not an automatic action queue.

## Privacy reminder

Do not upload sensitive customer or financial data to public systems. Run tools locally and share outputs only with people who need them.

## Optional JSON workflow

If you prefer structured input, convert spreadsheet rows to JSON with the same field names used in the examples folder.
