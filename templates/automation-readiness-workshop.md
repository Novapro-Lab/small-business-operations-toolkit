# Automation Readiness Workshop

Use this checklist with your team before buying or building software.

## 1. Name the workflow

- Process name
- Why it matters to revenue or customer experience

## 2. Walk through the real process

- Ask three people how they handle the same task today.
- Write down differences without judging them yet.

## 3. Define ownership

- Who owns outcomes?
- Who handles exceptions?

## 4. Document inputs and outputs

- What information is required at each step?
- Where does data live today?

## 5. Separate rules from judgment

- Repeatable rules
- Decisions that need a person

## 6. Run the readiness checker

```bash
node tools/automation-readiness-checker/index.js your-process.json --markdown
```

## 7. Decide the next step

- Improve documentation
- Pilot a small automation
- Delay software until the process stabilizes

## 8. Set review criteria

- Error rate
- Customer response time
- Staff time saved
- Exception volume

This workshop is a planning aid. It does not replace professional operational or legal advice.
