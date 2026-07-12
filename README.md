# Report Submission Date Registerer

Google Apps Script (GAS) that creates an all-day calendar event on the **last business day of the current month**, skipping weekends and Japanese public holidays.

Typical use: run near the start of each month (e.g. day 1) so the month-end report deadline is already on your calendar.

## Behavior

1. Uses the execution date's year/month.
2. Finds the last weekday that is not a Japanese public holiday.
3. Creates an all-day event on that date in the default calendar.
4. Sets a popup reminder and clears other default reminders.
5. **Idempotent**: if an all-day event with the same title already exists on that date, creation is skipped.

Holiday data comes from the Google Calendar holiday calendar  
`ja.japanese#holiday@group.v.calendar.google.com`.

## Configuration

Edit `CONFIG` in `src/main.js`:

| Key                      | Meaning                                         | Default                                           |
| ------------------------ | ----------------------------------------------- | ------------------------------------------------- |
| `TITLE`                  | Event title (also used for duplicate detection) | `"Work Report Submission"`                        |
| `HOLIDAY_CALENDAR_ID`    | Japanese holiday calendar ID                    | `ja.japanese#holiday@group.v.calendar.google.com` |
| `POPUP_REMINDER_MINUTES` | Popup reminder minutes before the event         | `900` (15 hours)                                  |

## Setup

1. `pnpm i`
2. `clasp login`
3. `clasp push`
4. In the GAS editor, create a **Time-driven** trigger:
   - Function: `createEventAtLastBusinessDay`
   - Event source: **Month timer**
   - Day of month: e.g. `1` (beginning of the month)
5. On first run, grant calendar permissions when prompted.

## Notes

- Time zone is `Asia/Tokyo` (`src/appsscript.json`).
- The script reads/writes the **default calendar**.
- Re-running in the same month should not create a second event (same title + same date).
