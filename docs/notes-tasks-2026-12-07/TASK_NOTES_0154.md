# Notes 0.1.54 TEST — TUG-81 — Task notes

Baseline main63a79550b77b960ba994906b5f600af8f458fd70 / 0.1.53 accepted. User requested and approved implementation9 December2026. SAFE0.1.20 unchanged.

Each task offers a small Note button. One editable plain-text note opens in an accessible native modal with title and labelled textarea; task list never displays the note text. Empty save removes the note; cancel/Escape do not save. Focus returns to the task button; Escape closes the modal before leaving Focus Mode. Notes are available for completed tasks too. Maximum10000characters.

## Data and compatibility
Optional `note` string inside existing `luna.task.v1` content JSON; no columns/tables/schema/key migration. Existing taskWrite atomic local save, timestamps, dirty flag and autoSync apply. Preserve title/dates/originalDate/priority/resolved/IDs and all unknown envelope fields. Transport remains exactly as baseline except version. Non-string notes are not overwritten. If the note changes while the modal is open, preserve newer data and keep the draft with a message. Missing/deleted task and storage failure keep the text open. Existing transport has no cross-device CAS; this local editing guard does not change remote concurrency guarantees.

## Verification
New Playwright test `tests/notes-task-note.cjs`: PASS create/read/edit/delete/cancel, completed task, Focus/Escape, HTML-looking text inert and hidden in list, metadata/envelope fields unchanged, row/from transport, local conflict, quota rollback/draft retention,9 viewport/theme layouts, real SW warmed online then offline reload/edit/reload. Existing `tests/notes-tasks.cjs`: PASS UI/tasks plus mocked transport concurrent append/staleACK/editinflight/ambiguous retry/receive and offline reload. Inline JS syntax and diff check PASS. Historical note editor roundtrip results recorded in Linear.

Harness correction: first offline attempt ran before app shell had entered cache; now performs controlled online reload and checks cache before disabling network. SW/auth/sync/manifest/start_url and other apps unchanged. No operational data written or real Google access performed. Android/tablet, actual cloud roundtrip/two devices and owner acceptance remain pending. TEST, not SAFE.

Rollback source63a7955; optional note survives older task editing through envelope spread, but use updated clients for testing. Publication/commit/read-back evidence follows in Linear TUG-81 and Estado Atual.

Historical editor roundtrip:99 assertions PASS after updating the expected release label0.1.53→0.1.54 in the test. Initial failure was the hardcoded old version, not application behavior.
