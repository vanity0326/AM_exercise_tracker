# Toni's Total Training Tracker — Version 89

Static/PWA tracker project for the existing Netlify deployment workflow. The deployable site is in `site/`; existing Netlify configuration and functions are retained.

## Version 89 — full-history and Apple Health correction
- History includes all imported Apple Health workouts on their actual dates, alongside manual tracker records, running records, and manually logged swims/classes.
- History presents manual and Apple Watch source details in expandable sections under the date entry. Original source details are retained; uncertain matches are not automatically merged.
- Import the complete Apple Health export ZIP or an extracted `export.xml` from History. The XML is processed locally in bounded chunks; it is not uploaded to a third-party service.
- Imports are idempotent: a second import of the same export adds no duplicate workout records.
- Full tracker backups include Coach and Apple Health workout data; restore brings those records back when the backup contains them.
- Coach, History and weekly strength-day reporting share the imported Apple Health workout records.

## Apple Health import
Open **History → Import Apple Health history** and select the Apple Health export ZIP or extracted `export.xml`. Keep the tracker open while it processes. The importer reads the `export.xml` entry from the ZIP and processes it locally. Existing workouts are deduplicated using activity type and start/end timestamps.

## Validation performed
- JavaScript syntax check passed.
- Tested against the full 654 MB extracted Apple Health XML in this workspace: 615 workouts parsed, spanning 2021-10-19 through 2026-12-21; 464 workouts included heart-rate zone groups; 135 swim workouts were recognized.
- Re-import test: 0 additional workouts; total remained 615.
- Tested the ZIP import path against the available Apple Health export ZIP: 615 workouts parsed; re-import added 0 duplicates.

## Deployment
No deployment is performed by generating this ZIP. Use the existing GitHub Desktop / Netlify workflow when you choose to publish.

## Known limitations
This release imports workout summaries, heart-rate statistics and workout-zone groups available in `export.xml`. It does not import GPX route tracks or every standalone Apple Health sample. A date/activity match is a presentation link, not destructive data merging; both original source records remain stored.


Version 91 routine archive fix: archive state now persists across reloads and remote library merges, archived templates are excluded from routine migration, and restore reinstates the saved routine without changing workout history.
