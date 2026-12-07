# Notes v0.1.50 TEST — TUG-78

Baseline: main c8ea15823778e510e8f0a23184e1d7cbaefaedf2, Notes 0.1.49 TEST. Formal SAFE 0.1.20 stays unchanged. User explicitly requested the next Notes implementation on 7 December 2026.

## Behavior

Tasks tab with Today (including overdue), Tomorrow, Upcoming (after tomorrow), Completed; quick creation, editing, date and priority, complete/reopen, rescheduling without changing original date, daily progress. Focus Mode hides the shell/navigation with a visible exit and Escape. Light/Dark/Outdoor; phone/tablet widths. Tasks do not appear in note lists, Home counts, Actions, Calendar, Timeline or note archive.

Daily progress denominator is tasks completed today plus incomplete tasks due today or earlier; rescheduling changes the pending workload, never originalDate. Completed history remains in Completed. Future roadmap items in TUG-78 are not included.

## Data and compatibility

No cloud schema migration or new table/key. Existing Notes A:R rows have type `Task`, title, and JSON in content: `{schema:"luna.task.v1",date:"YYYY-MM-DD",originalDate:"YYYY-MM-DD",priority:"low|normal|high"}`. Completion uses existing resolved/resolvedAt metadata. Unknown envelope versions are preserved, not edited. Each task write persists the entire Notes key once, rolling back the in-memory mutation on failure. No operational cloud write during development/testing. Real Notes!A1:R2 headers were consulted read-only; TUG-46 remains open.

`notes-v013.html` is the permanent installed address and now carries 0.1.50 TEST. `notes.html` routes there, aligning browser and installed shortcut. Manifest/start_url, worker, icons and all historical/SAFE files are untouched.

Older builds preserve the envelope in transport but show Task rows as notes and still have the known sync limitations. Update all clients before multi-device testing. Do not edit Tasks from older Notes versions. Rollback source is c8ea158 / unchanged notes-v016-test.html; no automatic data downgrade, clear or destructive migration.

## Required transport protection

Recovered only the audited Notes sync helper from official branch fix/luna-integrity-continuation-15oct2026 (05e1752), not its other changes. New records use Sheets batchUpdate appendCells with server-side row allocation and sheetId resolved by exact title, never values.append or client nextRow reservation. Existing records retain exact-row RAW PUT. Full read-back payload is required before merge/ACK; local edits during a sync remain dirty, and the UI does not claim Sincronizado with pending edits. Missing remote rows do not delete acknowledged local records. No CAS for edits of the same ID; mixed old/new clients are not proven safe. TUG-30 and TUG-35 remain open for broader and live acceptance.

## Validation

- `NODE_PATH=<jsdom installation>/node_modules node tests/notes-roundtrip.cjs notes-v013.html`: **99 assertions PASS** against the new entry (editor formatting, save/reload/edit, Actions indices, row/from).
- `CHROMIUM_PATH=<Chromium executable> node tests/notes-tasks.cjs`: **PASS**, self-hosted HTTP test, Playwright. Tasks creation/editing/buckets, overdue/original date, complete/reopen/progress, Focus/Escape, storage quota preservation, reload, note separation, escaping of HTML title, row/from, 360/768/1024 × three themes with no task-panel overflow. Transport mocks cover interleaved creation, divergent read-back, edit during write, ambiguous response/retry by ID, remote reception. Real SW and offline reload preserve tasks.
- Inline JavaScript syntax and git diff --check: **PASS**.
- System /usr/bin/chromium was a wrapper with missing binary; CDN install failed403. QA used the Chromium binary from npm @sparticuz/chromium in /tmp, no QA dependency shipped.
- During QA, date input intrinsic minimum overflowed at360px. Fixed width100%/min-width0, subsequent nine viewport/theme combinations PASS. Playwright check() re-resolved a disappearing row after completion; changed test interaction to click(), mirroring actual user action.

Pending: Android/physical tablet, real application OAuth/Google Sheets read-back, two actual updated devices and user acceptance. This is TEST, not SAFE. Publication/hashes/commits are recorded in TUG-78 and Linear Estado Atual.
