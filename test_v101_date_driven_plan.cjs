const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, 'site/app.js'), 'utf8');

assert.doesNotMatch(source, /V70_HOLIDAY_ASSIGNMENTS/, 'no fixed calendar-to-workout assignment table remains');
assert.doesNotMatch(source, /removeHolidayBlockDefaults|iron-log-v100-date-driven-plan-cleanup/, 'no legacy holiday/date cleanup runs in the current app');
assert.match(source, /function planForDate\(date\) \{ return logs\[date\]\?\.plan \|\| \{\}; \}/, 'planner reads a plan by exact date');
assert.match(source, /const date = addDaysIso\(start,i\).*plan = planForDate\(date\)/, 'weekly plan resolves each weekday from its own date');

const activityStart = source.indexOf('function overviewActivitiesFor(date) {');
const activityEnd = source.indexOf('\nfunction overviewWeekStart', activityStart);
assert(activityStart >= 0 && activityEnd > activityStart);
const activities = source.slice(activityStart, activityEnd);
assert.doesNotMatch(activities, /dayLog\.plan\.primary/,'primary plan is not injected into the cardio activity list');
assert.doesNotMatch(activities, /dayLog\.dayId/,'stale Log day selection is not treated as a planned activity');
assert.match(source, /function overviewLevelUpFor\(date\)/,'Level Up has a separate resolver');
assert.match(source, /<h2>Level Up<\/h2>/,'day view renders Level Up separately from Cardio');
assert.match(source, /const levelUp = overviewLevelUpFor\(date\)/,'week view reads the same date-specific Level Up selection');

// A compact behavior model for the required separation: primary is the plan
// label; Level Up is its own selection; Cardio activity list is only real
// cardio session data, never the primary plan or stale Log designation.
function model(day) {
  return {
    primary: day.plan?.primary || null,
    levelUp: day.plan?.levelup || null,
    cardio: (day.classSessions || []).filter(x => x.category === 'cardio').map(x => x.name)
  };
}
assert.deepEqual(model({plan:{primary:'core'},dayId:'upper',classSessions:[]}), {primary:'core',levelUp:null,cardio:[]});
assert.deepEqual(model({plan:{primary:'lower'},dayId:'cardio',classSessions:[]}), {primary:'lower',levelUp:null,cardio:[]});
assert.deepEqual(model({plan:{primary:'core',levelup:'lu-bank:swim'},classSessions:[]}), {primary:'core',levelUp:'lu-bank:swim',cardio:[]});
assert.deepEqual(model({plan:{primary:'rest'},dayId:'lower',classSessions:[{category:'cardio',name:'Swim (Laps)'}]}), {primary:'rest',levelUp:null,cardio:['Swim (Laps)']});
console.log('v101 date-driven planning and At a Glance regression tests passed');
