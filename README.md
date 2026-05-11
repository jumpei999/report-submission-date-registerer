# Last Business Day Task Creator

This Google Apps Script (GAS) automatically schedules a task on the last business day of every month, accounting for weekends and Japanese public holidays.

## Setup

1. `pnpm i`
2. `clasp login`
3. `clasp push`
4. In the GAS editor, set up a Time-driven trigger with Month timer as the event source.
