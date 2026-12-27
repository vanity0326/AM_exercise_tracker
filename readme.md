# Total Transformation Tracker — Version 99

Version 99 builds on Version 98 and hardens shared synchronization. The Netlify data function now uses Netlify Blobs ETags with conditional writes. If another device updates the shared record between read and write, the function rereads the latest record, recomputes the merge, and retries instead of blindly overwriting the concurrent update. The browser also retries bounded contention responses.

Existing Version 98 merge protections remain in place: routine archive/delete/restore markers, same-date workout record merges, Coach data synchronization, incomplete-snapshot preservation, and History/Progress/Coach collection normalization.

## Release notes
See `CHANGELOG_v100.txt`.

## Deployment caution
Keep the existing Netlify site, environment variables, and `iron-log` Blobs store. Do not clear the store or create a new site. Before deploying, download and retain a separate full JSON backup from the current app. This package has not been deployed.


Version 100 adds a saved-routine removal correction: removed exercises are cleared from stale, unstarted date-specific copies of the selected routine while completed workout history remains unchanged. See `CHANGELOG_v100.txt`.
