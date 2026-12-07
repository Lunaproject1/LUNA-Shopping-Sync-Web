# Notes v0.1.51 TEST — Tasks daily workspace (TUG-79)

Baseline: a52673f6f47a209aa12aeea93df41811dcad8ebd / v0.1.50 TEST, user accepted. Formal SAFE v0.1.20 remains unchanged. User requested the visual daily dashboard and tablet Focus design shown in their Projeto Luna10 references.

## Result

- LUNA identity in Light/Dark/Outdoor: daily date, heading, three counters (pending high priority / pending due today including overdue / completed today), percentage and green progress.
- Priority colours and explicit labels: high red, normal amber, low neutral. Round checkboxes. Today's completed tasks stay visible below pending tasks, struck through/green, and can be reopened.
- Priority-first sorting, then date, stable creation time. Overdue tasks keep dates. Discreet per-task menu for edit/reschedule and Today/Tomorrow. Quick composer below the list with optional date and priority.
- Dedicated responsive Focus workspace: shell/navigation hidden, large date/counters/text, nearly full viewport, visible exit, Escape, sync button with status at tablet widths. Same data/handlers as standard mode.
- Per-device initial view preference Home/Notes/Tasks/Focus in Tasks → Preferências deste dispositivo. New local preference key luna.notes.startview.v01; Home stays the default until chosen. Reload restores current context/Focus; incoming note links take precedence.

## Compatibility

Cloud and storage contract remain Notes A:R / type Task / content schema luna.task.v1. Dates now accept empty strings for undated Tasks; both date and originalDate remain explicitly present. Changing a previously undated task preserves originalDate="". Upcoming includes undated tasks. Dated v0.1.50 payloads load unchanged, no automatic data migration/rewrite. Older v0.1.50 clients preserve but cannot edit undated envelopes; update clients before using optional dates. Completion still uses the existing resolved/resolvedAt metadata. No schema, auth, synchronization, PWA manifest/id/start_url, worker, installed URL or other app changes. Code comparison proves the entire API/auth/cloud transport/sync section identical except release version.

Daily denominator remains completed today plus incomplete tasks due today/overdue. Undated/future tasks are outside today's pending workload. Displaying completed tasks in Today does not include them in pending/high counters.

Future items in references (recurrence/categories/reminders/subtasks/note conversion/history search) remain roadmap, not part of this release.

## Verification

- Syntax and diff checks PASS.
- 99 Notes editor roundtrip assertions PASS on notes-v013.html v0.1.51.
- Existing real Chromium Tasks workflow PASS after adjusting intentional Today and menu UI behavior; includes local quota/reload, separation/row mapping, synthetic concurrency/ACK/edit during sync/ambiguous retry/reception and real SW offline reload.
- New tests/notes-tasks-visual.cjs PASS: daily counters/percentage/completed inline/priority-first, action menus, undated create/reschedule/originalDate preservation/transport, per-device preference with unchanged Task bytes, cold-open Focus/reload/Escape, draft survival across filters, unknown envelope preservation.
- 18 combinations of phone360 / portrait tablet768 / landscape tablet1280 × Light/Dark/Outdoor × standard/Focus: no panel or page overflow. Native date/select colour scheme follows theme.
- Synthetic screenshots manually inspected for tablet Dark standard and Focus, mobile Focus. Browser binary installed in temporary QA tooling, not shipped. No operational data read/write required for this UI release.

Pending physical Android/tablet visual acceptance and real Google multi-device regression for this release. Technical mocks do not certify new live Google tests. Previous v0.1.50 operational acceptance remains recorded. New release TEST, no automatic SAFE promotion.

Rollback source: baseline commit a52673f. Do not clear storage or reserialize optional-date Tasks through older clients. Publish to the same permanent notes-v013.html address; notes.html already routes there.
