# Total Transformation Tracker — Version 98

This is the Version 98 project package. The visible app version, JavaScript APP_VERSION, HTML asset query strings, and service-worker cache name are all v98.

Version 98 corrects cross-device data synchronization: routine archive/delete/restore markers are retained as marker objects by the server; workout records for the same date are merged instead of replacing one another wholesale; and Coach records are included in the shared sync payload and saved after Coach edits. Local records are preserved when remote snapshots are incomplete.

The package has passed local JavaScript syntax and version-consistency checks. Live Netlify Blobs synchronization and multi-device behavior have not been tested because that requires deployment.

Additional Version 98 correction: History, Progress, and Coach now normalize exercise collections before iterating, so valid array, keyed-object, and wrapped collection shapes from older or synchronized data do not crash section rendering.
