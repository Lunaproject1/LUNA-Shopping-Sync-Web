# Notes 0.1.55 TEST — TUG-82 — Workspace usability

Baseline5298b55c8a9283cf370d5515d7c5da339bf745e3 / Notes0.1.54 accepted. Owner approved all six proposals9 December2026. Preserve SAFE0.1.20, permanent entrypoint, manifest/start_url, SW, auth, cloud serializer and other applications. Synthetic data only; no operational writes.

## Behavior

- Unified search matches titles, note bodies, internal task notes, subtasks, tags and dossier/category text; accent-insensitive terms. Results show titles/types, open note or task details; completed records searchable. At most100 results shown with refinement hint. Existing note-only filters remain available.
- Workspace context reuses existing categories/active dossiers. Filters task lists/counters, Notes list and unified results. New ad-hoc tasks inherit selected context; note-derived tasks inherit source dossier/category/section. No new operational dossiers/categories created.
- Task ellipsis menu contains direct date and priority controls; Today/Tomorrow retained. Desfazer restores last Task action in current session after checking all involved records remain unchanged. Uses compensating dirty/timestamp writes, tombstone for a created record. Newer edits never replaced; undo history not persisted across reload.
- Details modal adds collapsed subtasks/context/repetition beside existing Note. Up to50 subtasks with stable UUID/text<=500chars/completion. List shows x/y summary; subtask text stays collapsed until opened. Marking items retains open state during that session. Parent completion remains explicit and independent. Unknown optional shapes/duplicate subtaskIDs preserved, editing blocked.
- Note view +Task takes selected text in viewed note (otherwise title), retains source link. Source deleted/unavailable labelled, never recreated. Task creation remains explicit through normal Add button.
- Daily/weekly/monthly repetition generates one next future occurrence upon completion, retains completed original and note/context/source, resets subtasks. Missed intervals do not create backlog. Monthly uses original day, clamps to month-end and restores original day in longer months. Undated repetition starts from completion day.

## Optional fields in existing luna.task.v1

`subtasks:[{id,text,done,...unknown}]`; `sourceNoteId`; `repeat:{frequency:'daily|weekly|monthly',rootId?,day?,nextDate?,...unknown}`. Existing note/unknown envelope fields preserved. category/dossierId/sectionId use existing Notes metadata/columns. No schema/table/localStorage key migration.

SuccessorID is deterministic UUIDv8-shaped128bit SHA256 prefix of `luna.task.repeat.v1|rootId|date`, with version/variant bits. Same root/date across devices yields same logical ID. Completed source stores nextDate; reopen/recomplete reuses same occurrence. Existing live successor never overwritten. Undo-created tombstone gets optional undoGenerated marker allowing explicit recompletion to restore that same logical occurrence; other tombstones not revived.

Local batch persists completion+successor in one Notes-key write. Quota failure restores model/disk, resets checkbox rendering and keeps draft. Undo checks fingerprints of all batch records; no physical history deletion. Existing Google sync unchanged, still no server CAS for concurrent edits; deterministic IDs prevent extra logical occurrences but do not claim new cloud transaction guarantees. Update all clients before testing optional features.

## QA

- New tests/notes-workspace.cjs PASS: source-note creation/link, detail note/context/subtasks, collapsed count and toggle+undo, search over task note/subtasks/normal notes, context, direct date/priority undo, deterministic daily/weekly/monthly month-end/history/reopen/recomplete/undo+same ID, guarded undo after newer edit, atomic quota rollback of completion+successor, cfg row/from exact optional content,9 viewport/theme layouts, SW warmed online then real offline reload.
- Existing tests/notes-tasks.cjs PASS: Tasks CRUD/filter/history/reschedule/originalDate/progress/Focus/quota, mocked cloud transport concurrent append/staleACK/editinflight/ambiguous retry/receive and offline reload.
- Existing tests/notes-task-note.cjs PASS: note CRUD/cancel/completed/Focus/Escape/escaping/conflict/quota/metadata/row mapping/9 layouts/offline editing+reload.
- tests/notes-roundtrip.cjs99 assertions PASS (expected version55); inline scripts syntax/diff check PASS. cfg/API/auth/sync block through searchValue byte-identical except version. SW/manifest unchanged.

Harness correction: async UUID comparison initially used await without async closure; fixed. Static diff scope initially included intentionally changed filteredNotes; narrowing to actual cloud block confirms byte identity. Neither failure required application changes. Final browser scenarios have no runtime exception.

Android/tablet, real Google multi-device concurrency/undo/tombstone propagation and owner acceptance NOT RUN. Synthetic transport is not real cloud verification. TEST, not SAFE. Rollback source5298b55, no destructive migration/clear. Older clients preserve unknown JSON but do not generate recurring successors; use updated clients. Publication/commit/read-back evidence follows in TUG-82/Estado Atual. Private LUNA dossier excluded from public git.
