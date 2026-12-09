# Notes 0.1.57 TEST — TUG-84 — Follow-up and local drafts

Baseline f990018b325578947f238f8b8bbb796dc2121727 / Notes0.1.56 accepted. Owner authorized the next recommended update9 December2026: waiting/review and recoverable Capture/Journal drafts. Other roadmap items (files/media/sharing/backlinks/voice) are deferred. SAFE0.1.20 unchanged.

## Tasks: waiting and review

Task Details > Subtasks, state and repetition adds State: A fazer, Aguardar resposta, Rever depois. Waiting has optional person/entity (<=120chars) and review date; Later requires a valid review date. Optional task-v1 envelope `followUp:{mode:'waiting'|'later',person:string,date:'YYYY-MM-DD'|'',...unknown}`; no new table/schema/column. Unknown envelope fields preserved. Unknown optional shapes block detail editing instead of replacing data.

Pending held tasks do not enter Today/Tomorrow/Upcoming workload, pending/high counters, Home pending actions or priority picker. Existing due/originalDate/priority/resolved/IDs remain unchanged. Em espera lists pending waiting tasks (including undated); Para rever lists pending dated follow-ups, future or due, sorted by review date. A waiting task with a review date can appear in both views without duplication of the record.

Hoje has a separate A rever section for reviewDate<=device-local today. Time/day changes only recompute views: never auto-resume, auto-complete, send messages or trigger notifications. Retomar explicitly deletes followUp and retains original due dates; existing guarded session undo restores the prior state. Completing a held recurring task retains historical followUp on the completed source, but the next occurrence is active and does not inherit followUp/focusDate. Completed records are not treated as held.

Review details opened from Home temporarily enter Tasks so the native modal has a visible ancestor; closing returns to Home and restores focus. Context/source/subtasks/notes/recurrence/transport stay compatible. Update all clients because old clients preserve fields but do not implement held-list semantics.

## Drafts: local, explicit recovery

Capture and day-journal input save synchronously to separate per-page-instance/kind keys: `luna.notes.draft.v1.capture.<instance>` and `.journal.<instance>`. Each value is `{schema:'luna.notes.draft.v1',kind,text,day,updatedAt,revision}`. Journal day is retained from typing. These keys never enter operational Notes K, row serialization, Google sync, notes counts or dirty flags.

Opening/reloading leaves fields empty and offers Recuperar rascunho. Recovery copies a chosen most-recent candidate to the new instance slot, verifies read-back, then removes only the unchanged source snapshot. It never replaces a different nonempty field or a journal draft from another day. Concurrent tabs own different keys: no shared mutable index, no overwriting another tab's draft while typing. Previous snapshots remain until explicit recovery/discard or normal confirmed save; no automatic expiry.

Typing failures/quota preserve DOM text and the previous stored snapshot, showing an error instead of success. Unknown/corrupt formats stay untouched with a notice. JSON fields cannot override the trusted actual storage key/raw snapshot. Pending candidates are never silently made operational notes. Explicit discard targets only the displayed/owned snapshot; it never deletes confirmed Notes data.

After confirmed save, remove only that page's draft matching the submitted text/day. New typing during an async Journal save remains in the field and its draft. Other-tab drafts are not removed. Local drafts are device/browser/profile-specific, not cloud copies. Browser storage clearing can remove them. Existing Emergency Wipe already removes the whole luna.notes prefix including new keys, and locked mode refuses to recreate drafts; that function is byte-identical to baseline. Other applications' keys preserved.

## QA

New tests/notes-followup-drafts.cjs PASS: held separation/counts/filters, due review and advancing day without writes/autoactivation, explicit resume+undo, active recurrence successor and unknown-field preservation, cfg row/from; typing affects only local drafts, reload/explicit recovery, save cleanup, newer typing during delayed Journal append, two tabs retaining both texts, candidate-specific discard, corrupt format preservation, trusted-key override defense, quota,9 layouts/modal visibility, real SW warmed then offline reload/recovery/save, existing Emergency Wipe and unrelated-key preservation.

Existing Hoje, Workspace, task-note and Tasks/synthetic cloud transport scenarios PASS; editor roundtrip99 assertions PASS after expected version57 update. Inline syntax/diff PASS. cfg/API/auth/sync block and Emergency Wipe function byte-identical except release version; manifest, SW and other apps unchanged. No operational data written.

Pre-publication issues: first new scenario found Home review modal under hidden Tasks ancestor; fixed navigation/return/focus and strengthened test to require actual visibility. Held helper adjusted to exclude completed records while preserving historical metadata. Draft storage object spread order hardened during review so untrusted key/raw properties cannot override real key/raw. No final browser runtime errors. Draft live-status text changes only when message changes, avoiding repeated announcements per keystroke.

## Delivery and limits

Actual Google two-device followUp/date edits/concurrency, physical Android/tablet/keyboard and owner acceptance NOT RUN. Synthetic transport is not real cloud verification; no server CAS or cloud transaction was added. Local drafts do not solve simultaneous edits to confirmed cloud notes. TEST, not SAFE. Rollback baseline f990018; no clearing/migration, optional JSON remains preserved by old serializers. Publication/commit/read-back evidence follows in TUG-84/Estado Atual/Dossier. Full private LUNA dossier excluded from public git.

Synthetic tablet Home and follow-up modal screenshots inspected. Advanced heading now names state; save confirmation reports task details instead of incorrectly saying an absent note was removed.
