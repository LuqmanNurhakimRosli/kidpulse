# KidPulse MY: Local-Only Prototype Design

Date: 26 November 2026. Status: awaiting review.

## Intent
A clickable KidPulse MY prototype for the ENT600 demonstration and report screenshots. It starts from an empty project. It must look and behave like a real childcare product while everything runs in the browser with fictional data.

## Goals
- Teacher portal and attendance kiosk first, polished, before any other portal.
- A change in one interface shows in the others, including across two open tabs.
- Overtime is calculated from centre rules and shown transparently.
- Data survives a refresh and can be reset before a demo.

## Non-goals
Backend, API, database, real login, camera access, real QR, payment gateway, OCR service, dark mode, real children's data.

## Anti-goals
- A screen that implies a simulated feature is a working integration.
- A demo that depends on the internet or on the time of day.

## Approaches considered
| Approach | Trade-off | Verdict |
|---|---|---|
| A. Figma only | Fastest; nothing runs | Rejected |
| B. Coded local prototype | Live demo; more work; no backend | **Chosen** |
| C. Production system | Real product; far beyond the course | Deferred to the report roadmap |

## Milestones
| Milestone | Scope | Gate |
|---|---|---|
| 1 | Foundation, demo login, teacher portal (roster, check-in/out, simulated QR, history, child profiles, incidents), kiosk | Screenshots approved |
| 2 | Admin: overview, children, registration queue with simulated OCR (review, approve, reject, request correction), attendance monitor, billing, achievements, settings | Screenshots approved |
| 3 | Parent: home, attendance, notifications, payments (success, pending, failed), achievements, profile | Screenshots approved |
| 4 | Cross-role demo story, polish, report screenshots and device mockups | Rehearsal fits the slot |

Only Milestone 1 has a task plan now. Milestones 2 and 3 are planned after the look is approved, so they reuse it.

## Design system
| Token | Value | Use |
|---|---|---|
| Primary | `#245B9E` | Main actions, navigation |
| Soft blue | `#E8F2FF` | Selected states, information cards |
| Teal | `#16A085` | Accents, icons |
| Amber | `#F5B544` | Accents, icons |
| Red | `#DC5555` | Accents, icons |
| Background | `#F8FAFC` | Page |
| White | `#FFFFFF` | Cards, dialogs |

Teal, amber and red are too light for small text (white on them fails WCAG AA 4.5:1). Status text uses darker shades:

| Status | Background | Text |
|---|---|---|
| Checked in | `#E3F5F0` | `#0F6B58` |
| Scheduled | `#FEF3DC` | `#855500` |
| Checked out | `#E8F2FF` | `#245B9E` |
| Absent | `#FCEBEB` | `#A83232` |

- Font: Plus Jakarta Sans. Icons: Lucide.
- Every status has a text label, never colour alone.
- Touch targets: at least 44px; at least 64px on the kiosk.
- Motion: short ease-out, transform and opacity only, off under reduced motion.
- Light theme only.

## Behaviour rules
- Statuses: scheduled (no record today), checked in, checked out, absent.
- Check-in is allowed from scheduled or absent. Check-out only from checked in. Absent only from scheduled.
- One attendance record per child per day. A repeat scan is rejected with a message.
- Teachers can undo the last action. The kiosk cannot.
- Overtime: `late = whole minutes after closing`. If `late <= grace`, no fee. Otherwise `ceil((late - grace) / block) x rate`. Defaults: 6:00 PM, 15 min grace, 15 min blocks, RM 5.00.
- The kiosk shows names and avatars only, no care or contact details. It returns home 6 s after success and after 30 s idle.

## Decisions made by Claude (change any of these)
1. App lives in `kidpulse-my/`; the folder name "Group Project" is not a valid package name.
2. Small built-in store over `localStorage`, no state library.
3. A "Simulated time" control, so a late pickup can be shown at any hour. The original brief had no way to do this.
4. Fictional centre "Taska Pelangi Ceria". Use Taska Anak Bestari's name only with its consent.
5. Illustrated avatars drawn in code; a decorative QR graphic; sample badges to "scan".
6. shadcn default preset.
7. A local Git repository, committing after each task.

## Open items
- The two reference images were not supplied to Claude. Put them in `docs/reference/`. Until then layouts follow the written description. They guide style only and are not copied.
- Report and pitch deadlines are unknown.
- The overtime rule and rate need confirmation from the pilot centre before the report presents them as validated.
- The demo story (admin, teacher, parent, late pickup) is complete only after Milestone 3. Its slot is 1:30 and the total pitch must drop from 5:00 to under 4:45.
