# KidPulse MY Milestones 2 to 4 (Admin, Parent, Demo) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Complete the prototype: admin portal, parent portal, a connected demo story and report visuals.

**Architecture:** As Milestone 1: pure domain functions over `AppState`, one store, client pages. Overtime charges follow attendance records; notifications and activity are derived, never stored.

**Spec:** `docs/superpowers/specs/2026-11-26-kidpulse-prototype-design.md`

## Global Constraints
- All Milestone 1 constraints hold. `AppState.version` becomes 2; older stored data is replaced by fresh sample data.
- Fictional MyKid numbers use state code `00` (never issued), and are masked except behind an explicit "Show" control.
- No file upload: registration uses built-in sample documents marked "Sample, not a real document".
- Payments, document reading and certificates say they are simulated or samples. Downloads use the browser's print dialog.
- Parent screens show only the demo parent's own children (`parentChildIds`).
- Fees: full day RM 450, half day RM 300, transit RM 200, registration RM 150.

## Review Focus
1. Undo or repeat of a late check-out: exactly one overtime line, none after undo (Task 1).
2. Paying twice, or paying a pending invoice again: refused (Tasks 1, 9).
3. Approving a registration twice: one child, one invoice (Task 2).
4. Invalid settings (blank, negative, huge): refused, old rules kept (Task 2).
5. A parent opening another family's invoice or certificate address: not shown (Tasks 6, 7).

## Tasks

### Task 1: Billing and data model v2
Files: `domain/{types,billing}.ts`, `domain/attendance.ts`, `store/{seed,store}.ts`; tests `domain/billing.test.ts`.
Produces: `Invoice { id; childId; category: 'monthly_fee'|'registration'|'overtime'; month; issuedOn; lines: { date; description; amountSen }[]; status: 'unpaid'|'pending'|'paid'|'failed'; method: 'fpx'|'duitnow'|'cash'|null; paidAt }`; `invoiceTotal(i)`; `outstandingSen(list)`; `syncOvertimeCharge(state, childId, date)`; `payInvoice(state, id, method, outcome: 'paid'|'pending'|'failed', at)`; `resolvePayment(state, id, outcome: 'paid'|'failed', at)`. Overtime lines join the month's open (unpaid or failed) overtime invoice; undo is refused once the line is pending or paid.

### Task 2: Registration, achievements, settings, activity
Files: `domain/{registration,achievements,centre,activity}.ts` with tests.
Produces: `SAMPLE_DOCUMENTS`; `submitRegistration(state, input, at, replaceId?)`; `reviewRegistration(state, id, 'approved'|'rejected'|'correction_requested', note, at)` (note required unless approving; approving creates child and registration invoice); `createAchievement(state, input, at)`; `updateCentre(state, input)`; `updateChild(state, id, input)`; `maskId(id)`; `getActivity(state, childIds, now)` newest first, never in the future.

### Task 3: Admin shell and overview
`/admin`: present, not checked in, pending registrations, outstanding fees, overtime cases this month, classroom presence, needs-attention list, recent activity.

### Task 4: Registration queue
`/admin/registrations`, `/admin/registrations/[id]`: filter by status, side-by-side sample document and fields, changes from the read values flagged, approve, reject, request correction.

### Task 5: Children, attendance, settings
`/admin/children` (search, classroom filter, edit dialog), `/admin/attendance` (date, classroom, counts, table), `/admin/settings` (centre rules with a worked overtime example).

### Task 6: Billing and receipts
`/admin/billing` (totals, status filter, search, record cash, resolve pending), `/receipt/[invoiceId]` (printable; only for paid invoices; parent view only for own children).

### Task 7: Achievements and certificates
`/teacher/achievements`, `/admin/achievements` (shared form and list), `/certificate/[achievementId]` (printable, marked sample).

### Task 8: Parent home, attendance, notifications
`/parent` (child switcher, at-centre status, overtime warning with live estimate, actions needed, latest updates), `/parent/attendance`, `/parent/notifications` (unread count cleared on visit).

### Task 9: Parent payments
`/parent/payments`: itemised invoices; FPX or DuitNow; demo outcome success, pending or failed; retry; receipt link.

### Task 10: Parent achievements, profile, registration
`/parent/achievements`, `/parent/profile` (care details, registrations and their status), `/parent/register` (sample document, simulated reading, correct fields with confidence, consent, submit and resubmit).

### Task 11: Demo story, polish, visuals
`e2e/demo-story.spec.ts` runs the five-step story; responsive and console checks cover every page; `scripts/mockups.mjs` writes front, angled, top and rear-stand views to `docs/mockups/`; `README.md` and `docs/demo-script.md`.

Each task: write its unit or browser test, watch it fail, implement, run it plus `npm run lint`, commit.
