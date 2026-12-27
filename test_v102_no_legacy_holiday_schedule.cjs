const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'site/app.js'), 'utf8');

// The old migration deleted plans from a hard-coded date onward. It must be gone.
for (const token of [
  'runV77Migrations',
  'clearPlansFromV77',
  '2026-11-27',
  'iron-log-v77-schedules-cleared-from-2026-11-27',
  'V70_HOLIDAY_ASSIGNMENTS'
]) assert.equal(source.includes(token), false, `legacy holiday scheduling token remains: ${token}`);

// No holiday/date migration function or call path may remain.
assert.doesNotMatch(source, /removeHolidayBlockDefaults|iron-log-v100-date-driven-plan-cleanup/);
assert.doesNotMatch(source, /V70_HOLIDAY_ASSIGNMENTS|2026-11-27/);

// The same date-specific plan record remains the source for weekly planning.
assert.match(source, /function planForDate\(date\) \{ return logs\[date\]\?\.plan \|\| \{\}; \}/);
assert.match(source, /const date = addDaysIso\(start,i\).*plan = planForDate\(date\)/);

// No cleanup path may delete all plans based on a fixed date range.
assert.doesNotMatch(source, /date\s*<\s*["']2026-/);
assert.doesNotMatch(source, /date\s*>=?\s*["']2026-/);
console.log('Version 103 legacy holiday scheduling removal tests passed');
