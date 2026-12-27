# Total Transformation Tracker — Version 101

Version 99 builds on Version 98 and hardens shared synchronization. The Netlify data function now uses Netlify Blobs ETags with conditional writes. If another device updates the shared record between read and write, the function rereads the latest record, recomputes the merge, and retries instead of blindly overwriting the concurrent update. The browser also retries bounded contention responses.

Existing Version 98 merge protections remain in place: routine archive/delete/restore markers, same-date workout record merges, Coach data synchronization, incomplete-snapshot preservation, and History/Progress/Coach collection normalization.

## Release notes
See `CHANGELOG_v101.txt`.

## Deployment caution
Keep the existing Netlify site, environment variables, and `iron-log` Blobs store. Do not clear the store or create a new site. Before deploying, download and retain a separate full JSON backup from the current app. This package has not been deployed.


Version 101 corrects saved-routine removal and At a Glance activity sourcing. At a Glance now uses explicit per-date Level Up selections rather than inferring planned activities from Log day designations or saved routine/date-list contents. See `CHANGELOG_v101.txt`.

### Sync recovery (Version 101 correction)
Failed remote reads and writes retain local data and automatically retry while online, using a capped backoff. Reconnection performs a fresh pull and then pushes the merged current state. Returning to the visible tab also retries pending sync. Hover or focus the sync badge to see the latest failure detail. Live Netlify behavior still requires deployment testing.

### Version 101 date-driven planning correction

The Weekly Plan is date-driven: each Monday–Sunday card reads and writes the plan for its own ISO date. No fixed calendar-to-workout assignment table is used to schedule days. Legacy untouched migration suggestions are cleared by their migration markers without changing explicitly edited plans or completed workout history. At a Glance separates the date's Primary plan, selected Level Up activity, and actual cardio/class activity; a Core/Lower/Upper/Rest Primary is never mislabeled as Cardio.
