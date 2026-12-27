# Total Transformation Tracker — Version 103

Version 99 builds on Version 98 and hardens shared synchronization. The Netlify data function now uses Netlify Blobs ETags with conditional writes. If another device updates the shared record between read and write, the function rereads the latest record, recomputes the merge, and retries instead of blindly overwriting the concurrent update. The browser also retries bounded contention responses.

Existing Version 98 merge protections remain in place: routine archive/delete/restore markers, same-date workout record merges, Coach data synchronization, incomplete-snapshot preservation, and History/Progress/Coach collection normalization.

## Release notes
See `CHANGELOG_v103.txt`.

## Deployment caution
Keep the existing Netlify site, environment variables, and `iron-log` Blobs store. Do not clear the store or create a new site. Before deploying, download and retain a separate full JSON backup from the current app. This package has not been deployed.


Version 103 corrects saved-routine removal and At a Glance activity sourcing. At a Glance now uses explicit per-date Level Up selections rather than inferring planned activities from Log day designations or saved routine/date-list contents. See `CHANGELOG_v103.txt`.

### Sync recovery (Version 103 correction)
Failed remote reads and writes retain local data and automatically retry while online, using a capped backoff. Reconnection performs a fresh pull and then pushes the merged current state. Returning to the visible tab also retries pending sync. Hover or focus the sync badge to see the latest failure detail. Live Netlify behavior still requires deployment testing.

### Version 103 date-driven planning correction

The Weekly Plan is date-driven: each Monday–Sunday card reads and writes the plan for its own ISO date. No fixed calendar-to-workout assignment table is used to schedule days. Legacy holiday-block cleanup and date-cutoff migrations are not run; saved date-specific plans and completed workout history remain untouched. At a Glance separates the date's Primary plan, selected Level Up activity, and actual cardio/class activity; a Core/Lower/Upper/Rest Primary is never mislabeled as Cardio.

### Daily reminder messages (Version 103)
The “HEY, YOU’RE DOING THIS!” card now has 31 encouraging messages. The selected message is based on the activity date, so it does not change on refresh and remains consistent across devices for the same date. Viewing another date selects that date’s message.


Version 103 final correction: the legacy V77 holiday-block cleanup and its hard-coded November 27, 2026 cutoff have been removed from startup, sync, offline, and restore paths. Saved date plans are no longer erased or altered by a calendar cutoff.


## Version 103 — verified synchronization
Version 103 includes the complete Version 102 feature set and corrections. It removes the remaining legacy holiday-block cleanup function and every invocation path, so startup, offline recovery, remote pulls, backup restore, and rendering no longer run that calendar-specific migration. Existing saved date plans and completed workout records are left intact.

The shared `iron-log` Netlify Blobs store now uses strong consistency for reads, including the read used to obtain the ETag for conditional writes. After a successful conditional write, the function performs a strongly consistent read-back and only returns `syncVerified: true` when the stored ETag matches the write result. The browser accepts a sync as complete only when that verification flag is present; otherwise it retains the local data and enters retry/error handling.

Live production behavior still requires deployment testing. Netlify Blobs strong consistency and conditional-write behavior are used according to the current Netlify API documentation.


## Version 105 synchronization correction

The `/api/data` function does not assume `setJSON()` always returns a result object. It verifies the exact saved payload with a strongly consistent read before acknowledging sync, retries conditional-write conflicts, and returns a logged HTTP 503 for unexpected storage failures. No existing Blobs data is cleared.
