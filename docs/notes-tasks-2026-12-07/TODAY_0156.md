# Notes 0.1.56 TEST — TUG-83 — Capture and Today

Baseline e8c24b1d90a41d6cef4e294976a993f8b34cc79c / Notes0.1.55 user accepted. Owner authorized next recommended update9 December2026: Quick Capture and Today. Waiting-for-reply, media, voice, sharing and further backlinks remain future proposals, not included. SAFE0.1.20 unchanged.

## Behavior

Home is relabelled Hoje, preserving mode home, entrypoint and per-device start preferences. Compact Today replaces a statistics-first start: quick capture, three manually selected tasks, daily notes, inbox and resume. Old library/counters/dossiers/pinned/important/reminders/history remain in a collapsible section with existing controls and IDs. Tasks/Notes/Actions/Calendar/Timeline remain available.

Quick capture accepts plain text without title/dossier requirement. Title derives from first trimmed line (<=80chars), full original text retained as content (<=10000chars). Source is existing metadata `LUNA Notes Inbox`; no new schema/key/columns. Inbox lists active unresolved Nota records with that source; Notes and unified search can still find them. Displays4 initially, up to100 when expanded with limit hint. Organize modal can edit title/context and save as regular note or convert explicitly into Task. Same ID/createdAt/text retained; source becomes LUNA Notes. Conversion stores full captured text in task-v1 note, date/originalDate/priority specified in modal; no copy or operational background conversion. Missing/changed capture rejected, draft retained on quota/error.

Three priorities are explicit task-v1 optional `focusDate:YYYY-MM-DD`. Existing priority high/normal/low and due/original dates unchanged. Completed choices remain visible for that day; remove a choice before adding another beyond3. Cross-device aggregation above3 is preserved and warned, never silently trimmed; remaining tasks stay in Tasks. Recurrent successor does not inherit focusDate. Choices sync through existing JSON transport. Existing guarded Tasks undo works for priority selection; Home refreshes after task mutation/failure.

Daily entries append to existing active Daily note for associatedDate, preserving full earlier content/metadata. Timestamp uses existing safe markup **HH:MM**, rendered through existing escaping renderer. Multiple existing Dailies are preserved; earliest created/ID is used. If absent, SHA256 namespace luna.notes.daily.v1 plus date produces a deterministic UUIDv8-shaped ID. Async creation rechecks existing data before writing; deleted/archived same-ID records not resurrected, resolved daily not silently reopened. Notes >40000chars refuse append without truncation. Input max10000. Draft day is bound when typing starts and shown explicitly, so midnight does not silently change its date. Disable submit during async ID preparation; editing draft during save does not clear newer text.

Resume lists due/overdue tasks outside the three choices plus recent notes. Last opened note reference is stored locally in `luna.notes.lastOpened.v01` (UI navigation only); missing/deleted IDs ignored. Render/sync/visibility refresh preserves unsaved input fields. Unsaved fields are not claimed to survive closing/reload. Ctrl/Cmd+Enter submits capture/journal. Timezone follows device-local day as existing Tasks.

## Integrity and compatibility

New Notes-key batch saves only affected records into copied model; storage failure restores in-memory state, keeps disk/draft, reports error. No writes to checks/history tables for these quick operations. Metadata serializer/auth/API/cloud sync block unchanged except release version. Existing server concurrency limitations remain; stable daily IDs do not create a cloud transaction or promise conflict-free simultaneous text appends. Update clients for new priority semantics. No operational data written; no manifest/start_url/SW/auth/other-app changes. Rollback source e8c24b1; no destructive migration, cache clear or storage reset.

## Validation

- New tests/notes-today.cjs PASS: capture, escaping, Inbox/row roundtrip, organize or task conversion preserving same ID/text/count;3 choices/limit/remove/completion and no focus inheritance in recurrence; append existing Daily preserving metadata, deterministic future-date reuse, draft day across midnight, quota failure retains model/disk/text, no resurrection of deleted Daily and no reopening resolved Daily, stale organizer conflict, continue/resume and rerender draft retention;9 viewport/theme layouts and modal bounds; real warmed SW offline capture/journal/reload.
- Existing Workspace scenario PASS; Tasks plus mocked transport concurrent append/staleACK/editinflight/ambiguous retry/receive PASS; task-note scenario PASS; editor roundtrip99 assertions PASS after expected version56 update.
- Syntax/diff PASS; cfg/API/auth/sync block byte-identical except version. Tablet synthetic screenshot inspected; compact layout, timestamp/checklist preview rendered safely. No screenshots operational data.
- Harness corrections: escaped newline in eval fixture; legacy homeTotal test uses textContent because old library is deliberately collapsed (innerText is empty while hidden). No application runtime exception in final scenarios.

Android/tablet physical, actual Google two-device Inbox/priority/daily append concurrency and owner acceptance NOT RUN. Synthetic transport is not real cloud verification. TEST, not SAFE. Publication/commit/read-back evidence follows in Linear TUG-83/Estado Atual/Dossier; private full dossier excluded from public git.
