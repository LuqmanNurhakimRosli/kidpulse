# KidPulse MY Milestone 1 (Teacher Portal and Kiosk) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A local-only KidPulse MY web app with demo login, a teacher portal and an attendance kiosk that share persisted sample data.

**Architecture:** Pure domain functions take an `AppState` and return a new one. A small store persists that state to `localStorage` and feeds React through `useSyncExternalStore`. Pages are client components that never hold their own copy of sample data.

**Tech Stack:** Next.js 16.4.6 (App Router), React 19, TypeScript (major installed by create-next-app; do not upgrade to 7), Tailwind CSS 4, shadcn/ui (CLI 4.23.1), Lucide React, Vitest, Playwright. Node 24.

**Spec:** `docs/superpowers/specs/2026-11-26-kidpulse-prototype-design.md`

## Global Constraints

- No backend, API routes, environment variables, camera access or external service. No network request at runtime beyond the app's own files.
- Fictional data only. No IC or MyKid numbers. Phone numbers use the form `012-000 00NN`.
- New runtime dependencies: only what shadcn installs, plus `lucide-react`. No state or QR library.
- Colours: primary `#245B9E`, soft `#E8F2FF`, teal `#16A085`, amber `#F5B544`, red `#DC5555`, background `#F8FAFC`, white `#FFFFFF`. Status text uses the darker shades in the spec.
- Font Plus Jakarta Sans via `next/font/google`. Light theme only.
- Touch targets at least 44px; kiosk at least 64px. Status always has a text label.
- Animate transform and opacity only; disable under `prefers-reduced-motion`.
- Money is integer sen. Dates are local `YYYY-MM-DD`; timestamps are ISO strings.
- Pages that read state show a loading skeleton until the browser state is available.
- All commands run in `kidpulse-my/` unless stated. Admin and Parent are placeholder pages in this milestone.

## Review Focus

1. Use before 8:00 AM Malaysia time: records belong to today, not the UTC date (Task 2).
2. Double tap or repeat scan: one record, a clear message the second time (Tasks 3, 4).
3. Kiosk and teacher tabs both writing: neither change is lost (Task 4).
4. Broken, outdated or blocked browser storage: the app still opens with sample data (Task 4).
5. A new day with yesterday's child never checked out: today starts clean and history says "No check-out" (Tasks 3, 4, 9).

## File Structure

```
kidpulse-my/
  e2e/                      Playwright specs, one per UI task
  src/
    app/                    page.tsx (demo login), teacher/, kiosk/, admin/, parent/
    components/             app-shell, demo-bar, child-avatar, status-badge
    components/attendance/  child-card, confirm-attendance-dialog, qr-scan-dialog
    components/ui/          shadcn output
    hooks/                  use-app-state, use-now
    lib/domain/             types, time, overtime, attendance, incidents
    lib/design/             status, contrast
    lib/store/              seed, store, browser-store
```

---

### Task 1: Scaffold, domain types and design tokens

**Files:**
- Create: `kidpulse-my/` (generated), `vitest.config.ts`, `src/lib/domain/types.ts`, `src/lib/design/{contrast,status}.ts`, `../.gitignore`
- Modify: `src/app/globals.css`, `src/app/layout.tsx`, `package.json`
- Test: `src/lib/design/status.test.ts`

**Interfaces:**
- Produces in `types.ts`:

```ts
export type AttendanceStatus = 'checked_in' | 'scheduled' | 'checked_out' | 'absent'
export interface Centre { name: string; closingTime: string; graceMinutes: number; blockMinutes: number; ratePerBlockSen: number }
export interface Classroom { id: string; name: string }
export interface Child { id: string; name: string; classroomId: string; allergies: string[]; careNotes: string; guardianName: string; guardianPhone: string }
export interface AttendanceRecord { childId: string; date: string; checkInAt: string | null; checkOutAt: string | null; absent: boolean; overtimeMinutes: number; overtimeFeeSen: number }
export type IncidentType = 'injury' | 'illness' | 'behaviour' | 'other'
export interface Incident { id: string; childId: string; occurredAt: string; type: IncidentType; description: string; actionTaken: string }
export interface AppState { version: 1; centre: Centre; classrooms: Classroom[]; children: Child[]; attendance: AttendanceRecord[]; incidents: Incident[]; seededDates: string[]; activeClassroomId: string; clockOverride: string | null }
```

- Produces: `contrastRatio(a: string, b: string): number`; `STATUS_STYLES: Record<AttendanceStatus, { label: string; bg: string; fg: string }>`

- [ ] **Step 1: Scaffold from the project root**

```bash
git init
npx --yes create-next-app@16.4.6 kidpulse-my --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes
cd kidpulse-my
npx --yes shadcn@4.23.1 init -d
npx --yes shadcn@4.23.1 add -y button card dialog select tabs badge input textarea label sonner skeleton
npm i -D vitest
```

Root `.gitignore`: `node_modules/`, `.next/`, `test-results/`, `playwright-report/`. Add script `"test": "vitest run"`. `vitest.config.ts`: include `src/**/*.test.ts`, alias `@` to `src`, set `process.env.TZ = 'Asia/Kuala_Lumpur'`. Read the generated `AGENTS.md` before writing Next.js code.

- [ ] **Step 2: Write the failing test**

```ts
import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'
import { STATUS_STYLES } from './status'

describe('design colours', () => {
  it('computes WCAG contrast', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0)
  })
  it.each(Object.entries(STATUS_STYLES))('%s text is readable', (_, s) => {
    expect(contrastRatio(s.fg, s.bg)).toBeGreaterThanOrEqual(4.5)
  })
  it.each(['#245B9E', '#0F6B58', '#A83232'])('white on %s is readable', (bg) => {
    expect(contrastRatio('#FFFFFF', bg)).toBeGreaterThanOrEqual(4.5)
  })
})
```

- [ ] **Step 3: Run `npm test`.** Expected: FAIL, modules not found.
- [ ] **Step 4: Create `types.ts`, `contrast.ts` and `status.ts`** with the labels and colours from the spec's status table.
- [ ] **Step 5: Apply the theme.** Map the spec colours onto shadcn's CSS variables in `globals.css` (`--primary`, `--secondary`/`--accent` = soft blue, `--background`, `--card`, `--destructive` = `#A83232`), remove the dark theme block, add a reduced-motion rule, and load Plus Jakarta Sans in `layout.tsx` with title "KidPulse MY".
- [ ] **Step 6: Run `npm test && npm run build`.** Expected: all tests pass, build succeeds.
- [ ] **Step 7: Commit** from the root: `git add . && git commit -m "chore: scaffold KidPulse MY with design tokens"`

### Task 2: Time and overtime

**Files:**
- Create: `src/lib/domain/{time,overtime}.ts`
- Test: `src/lib/domain/{time,overtime}.test.ts`

**Interfaces:**
- Consumes: `Centre`
- Produces: `toDateKey(d: Date): string`; `resolveNow(real: Date, override: string | null): Date`; `formatTime(d: Date): string`; `formatRM(sen: number): string`; `type OvertimeRules = Omit<Centre, 'name'>`; `interface Overtime { lateMinutes: number; billableBlocks: number; feeSen: number }`; `calculateOvertime(checkOutAt: Date, rules: OvertimeRules): Overtime`; `describeOvertime(o: Overtime, rules: OvertimeRules): string`

- [ ] **Step 1: Write the failing tests**

```ts
// time.test.ts
const at = (h: number, m: number, s = 0) => new Date(2026, 10, 26, h, m, s)

it('uses the local date before 8 AM', () => expect(toDateKey(at(0, 30))).toBe('2026-11-26'))
it('applies a simulated time to today', () => expect(resolveNow(at(9, 0, 45), '18:40')).toEqual(at(18, 40)))
it.each([null, 'abc', '25:00'])('ignores override %s', (o) => expect(resolveNow(at(9, 0), o)).toEqual(at(9, 0)))
it.each([[0, 5, '12:05 AM'], [8, 47, '8:47 AM'], [12, 0, '12:00 PM']])('formats %i:%i', (h, m, out) =>
  expect(formatTime(at(h, m))).toBe(out))
it('formats ringgit', () => {
  expect(formatRM(0)).toBe('RM 0.00')
  expect(formatRM(1000)).toBe('RM 10.00')
})
```

```ts
// overtime.test.ts
const rules = { closingTime: '18:00', graceMinutes: 15, blockMinutes: 15, ratePerBlockSen: 500 }
const at = (h: number, m: number, s = 0) => new Date(2026, 10, 26, h, m, s)

it.each([
  [17, 0, 0, 0, 0], [18, 0, 0, 0, 0], [18, 15, 15, 0, 0], [18, 16, 16, 1, 500],
  [18, 30, 30, 1, 500], [18, 31, 31, 2, 1000], [18, 40, 40, 2, 1000],
])('%i:%i', (h, m, lateMinutes, billableBlocks, feeSen) =>
  expect(calculateOvertime(at(h, m), rules)).toEqual({ lateMinutes, billableBlocks, feeSen }))

it('ignores seconds inside the grace minute', () => expect(calculateOvertime(at(18, 15, 59), rules).feeSen).toBe(0))
it('follows centre settings', () =>
  expect(calculateOvertime(at(18, 1), { closingTime: '17:30', graceMinutes: 0, blockMinutes: 30, ratePerBlockSen: 800 }).feeSen).toBe(1600))
it('explains the charge', () => {
  expect(describeOvertime(calculateOvertime(at(18, 10), rules), rules)).toBe('No overtime')
  expect(describeOvertime(calculateOvertime(at(18, 40), rules), rules))
    .toBe('40 min after 6:00 PM, 15 min grace: 2 × RM 5.00 = RM 10.00')
})
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL, functions not defined.
- [ ] **Step 3: Implement both files.** Format with local date getters, never `toISOString` or locale-dependent casing.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add time and overtime rules`

### Task 3: Attendance rules

**Files:**
- Create: `src/lib/domain/attendance.ts`, `src/lib/domain/test-fixtures.ts`
- Test: `src/lib/domain/attendance.test.ts`

**Interfaces:**
- Consumes: Task 1 types, `toDateKey`, `calculateOvertime`
- Produces:

```ts
export type AttendanceError = 'unknown_child' | 'already_checked_in' | 'already_checked_out' | 'already_absent' | 'not_checked_in' | 'before_check_in'
export type AttendanceResult =
  | { ok: true; state: AppState; record: AttendanceRecord; previous: AttendanceRecord | undefined }
  | { ok: false; error: AttendanceError }
getRecord(state, childId: string, date: string): AttendanceRecord | undefined
getStatus(state, childId: string, date: string): AttendanceStatus
checkIn(state, childId: string, at: Date): AttendanceResult
checkOut(state, childId: string, at: Date): AttendanceResult
markAbsent(state, childId: string, date: string): AttendanceResult
restoreRecord(state, childId: string, date: string, previous: AttendanceRecord | undefined): AppState
countByStatus(state, childIds: string[], date: string): Record<AttendanceStatus, number>
getHistory(state, childId: string): AttendanceRecord[]   // newest first
attendanceErrorMessage(error: AttendanceError, childName: string): string
// test-fixtures.ts: makeState(overrides?: Partial<AppState>): AppState
//   centre rules as in Task 2, classroom 'bluebirds', children c01 'Aiman' and c02 'Sofia', no records
```

- [ ] **Step 1: Write the failing tests**

```ts
const day = '2026-11-26'
const at = (h: number, m: number) => new Date(2026, 10, 26, h, m)
const must = (r: AttendanceResult) => { if (!r.ok) throw new Error(r.error); return r }
const errorOf = (r: AttendanceResult) => (r.ok ? null : r.error)

it('checks in without mutating the input', () => {
  const s = makeState()
  const r = must(checkIn(s, 'c02', at(8, 0)))
  expect(getStatus(r.state, 'c02', day)).toBe('checked_in')
  expect(s.attendance).toHaveLength(0)
})
it('rejects a repeat check-in', () => {
  const r = must(checkIn(makeState(), 'c02', at(8, 0)))
  expect(errorOf(checkIn(r.state, 'c02', at(8, 1)))).toBe('already_checked_in')
})
it('charges overtime on late check-out and keeps the previous record', () => {
  const a = must(checkIn(makeState(), 'c02', at(8, 0)))
  const b = must(checkOut(a.state, 'c02', at(18, 40)))
  expect(b.record).toMatchObject({ overtimeMinutes: 40, overtimeFeeSen: 1000 })
  expect(b.previous).toEqual(a.record)
  expect(errorOf(checkIn(b.state, 'c02', at(19, 0)))).toBe('already_checked_out')
  expect(errorOf(checkOut(b.state, 'c02', at(19, 0)))).toBe('already_checked_out')
})
it('rejects check-out when not checked in or before check-in', () => {
  expect(errorOf(checkOut(makeState(), 'c02', at(9, 0)))).toBe('not_checked_in')
  const a = must(checkIn(makeState(), 'c02', at(9, 0)))
  expect(errorOf(checkOut(a.state, 'c02', at(8, 30)))).toBe('before_check_in')
})
it('lets an absent child arrive, but not a present child be absent', () => {
  const a = must(markAbsent(makeState(), 'c02', day))
  expect(errorOf(markAbsent(a.state, 'c02', day))).toBe('already_absent')
  const b = must(checkIn(a.state, 'c02', at(10, 0)))
  expect(b.record.absent).toBe(false)
  expect(errorOf(markAbsent(b.state, 'c02', day))).toBe('already_checked_in')
})
it('undoes an action', () => {
  const r = must(checkIn(makeState(), 'c02', at(8, 0)))
  expect(getStatus(restoreRecord(r.state, 'c02', day, r.previous), 'c02', day)).toBe('scheduled')
})
it('starts a new day clean when yesterday was never checked out', () => {
  const y = must(checkIn(makeState(), 'c02', new Date(2026, 10, 25, 8, 0)))
  expect(getStatus(y.state, 'c02', day)).toBe('scheduled')
  expect(errorOf(checkOut(y.state, 'c02', at(9, 0)))).toBe('not_checked_in')
})
it('counts statuses and orders history', () => {
  const y = must(checkIn(makeState(), 'c02', new Date(2026, 10, 25, 8, 0)))
  const t = must(checkIn(y.state, 'c02', at(8, 0)))
  expect(countByStatus(t.state, ['c01', 'c02'], day)).toEqual({ checked_in: 1, scheduled: 1, checked_out: 0, absent: 0 })
  expect(getHistory(t.state, 'c02').map((r) => r.date)).toEqual([day, '2026-11-25'])
})
it('rejects an unknown child', () => expect(errorOf(checkIn(makeState(), 'nope', at(8, 0)))).toBe('unknown_child'))
it('words errors for people', () => {
  expect(attendanceErrorMessage('already_checked_in', 'Sofia')).toBe('Sofia is already checked in.')
  expect(attendanceErrorMessage('already_checked_out', 'Sofia')).toBe('Sofia has already checked out today.')
  expect(attendanceErrorMessage('already_absent', 'Sofia')).toBe('Sofia is already marked absent.')
  expect(attendanceErrorMessage('not_checked_in', 'Sofia')).toBe('Sofia is not checked in.')
  expect(attendanceErrorMessage('before_check_in', 'Sofia')).toBe('Check-out time is earlier than check-in. Check the demo clock.')
  expect(attendanceErrorMessage('unknown_child', '')).toBe('This badge does not match a child.')
})
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement `attendance.ts` and the fixture.**
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add attendance rules`

### Task 4: Sample data and persistent store

**Files:**
- Create: `src/lib/store/{seed,store}.ts`
- Test: `src/lib/store/{seed,store}.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3
- Produces: `createSeed(now: Date): AppState`; `ensureDay(state: AppState, now: Date): AppState` (same reference when the day is already seeded)

```ts
export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
export interface Store {
  getSnapshot(): AppState
  subscribe(listener: () => void): () => void
  update(change: (s: AppState) => AppState): void
  transact<R extends { ok: true; state: AppState } | { ok: false }>(change: (s: AppState) => R): R
  reset(): void
}
createStore(storage: StorageLike | null, seed: () => AppState, key?: string): Store  // key default 'kidpulse-my/v1'
```

**Sample data:** centre `Taska Pelangi Ceria` with the default rules; `activeClassroomId: 'bluebirds'`; no incidents.

| Classroom | Checked in | Scheduled | Checked out | Absent |
|---|---|---|---|---|
| `bluebirds` "Bluebirds" | c01 Aiman, c05 Rayyan, c06 Mia, c07 Danish, c08 Aisyah, c09 Irfan, c10 Nur Iman | c02 Sofia, c11 Arjun, c12 Mei Lin | c04 Hana | c03 Adam |
| `sunflowers` "Sunflowers" | c13 Harith, c14 Zara, c15 Umar, c16 Priya, c17 Jun Wei | c18 Qaisara, c19 Hafiz | none | c20 Alya |

Allergies: Sofia `Peanuts`, Rayyan `Dairy`, Mia `Eggs`; others none. Today's check-ins are 7:30 AM plus 2 minutes per child, Hana's check-out is 12:00 PM, and any time later than `now` is clamped to `now`. `createSeed` also adds the previous 3 days, every child 8:00 AM to 5:30 PM.

- [ ] **Step 1: Write the failing tests**

```ts
// seed.test.ts
const now = new Date(2026, 10, 26, 9, 0)
const ids = (s: AppState, room: string) => s.children.filter((c) => c.classroomId === room).map((c) => c.id)

it('seeds both classrooms', () => {
  const s = createSeed(now)
  expect(countByStatus(s, ids(s, 'bluebirds'), '2026-11-26')).toEqual({ checked_in: 7, scheduled: 3, checked_out: 1, absent: 1 })
  expect(countByStatus(s, ids(s, 'sunflowers'), '2026-11-26')).toEqual({ checked_in: 5, scheduled: 2, checked_out: 0, absent: 1 })
  expect(getHistory(s, 'c02')).toHaveLength(3)
})
it('never seeds a time in the future', () => {
  const early = new Date(2026, 10, 26, 6, 0)
  for (const r of createSeed(early).attendance)
    for (const t of [r.checkInAt, r.checkOutAt]) if (t) expect(new Date(t) <= early).toBe(true)
})
it('adds a new day once and leaves history alone', () => {
  const s = createSeed(now)
  expect(ensureDay(s, now)).toBe(s)
  const next = ensureDay(s, new Date(2026, 10, 27, 9, 0))
  expect(next.attendance.filter((r) => r.date === '2026-11-26')).toEqual(s.attendance.filter((r) => r.date === '2026-11-26'))
  expect(countByStatus(next, ids(next, 'bluebirds'), '2026-11-27').checked_in).toBe(7)
})
```

```ts
// store.test.ts
class Mem { m = new Map<string, string>(); getItem(k: string) { return this.m.get(k) ?? null } setItem(k: string, v: string) { this.m.set(k, v) } }
const now = new Date(2026, 10, 26, 9, 0)
const seed = () => createSeed(now)
const status = (s: Store, id: string) => getStatus(s.getSnapshot(), id, '2026-11-26')

it('saves the first seed so history survives to the next day', () => {
  const mem = new Mem()
  createStore(mem, seed).getSnapshot()
  expect(mem.getItem('kidpulse-my/v1')).not.toBeNull()
})
it('persists across instances', () => {
  const mem = new Mem()
  createStore(mem, seed).transact((s) => checkIn(s, 'c02', now))
  expect(status(createStore(mem, seed), 'c02')).toBe('checked_in')
})
it('keeps changes from two tabs', () => {
  const mem = new Mem(), a = createStore(mem, seed), b = createStore(mem, seed)
  a.getSnapshot(); b.getSnapshot()
  a.transact((s) => checkIn(s, 'c02', now))
  b.transact((s) => checkIn(s, 'c11', now))
  for (const s of [a, b]) expect([status(s, 'c02'), status(s, 'c11')]).toEqual(['checked_in', 'checked_in'])
})
it('returns a stable snapshot', () => {
  const s = createStore(new Mem(), seed)
  expect(s.getSnapshot()).toBe(s.getSnapshot())
})
it.each(['{bad', '{"version":2}', '{"version":1}', 'null'])('recovers from stored %s', (raw) => {
  const mem = new Mem(); mem.setItem('kidpulse-my/v1', raw)
  expect(createStore(mem, seed).getSnapshot().children).toHaveLength(20)
})
it.each([
  ['missing', null],
  ['blocked', { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }],
])('works in memory when storage is %s', (_, storage) => {
  const s = createStore(storage, seed)
  s.transact((x) => checkIn(x, 'c02', now))
  expect(status(s, 'c02')).toBe('checked_in')
})
it('notifies only on real change and rejects repeats', () => {
  const s = createStore(new Mem(), seed); let calls = 0
  s.subscribe(() => calls++)
  s.update((x) => x)
  expect(calls).toBe(0)
  expect(s.transact((x) => checkIn(x, 'c02', now)).ok).toBe(true)
  expect(s.transact((x) => checkIn(x, 'c02', now)).ok).toBe(false)
  expect(calls).toBe(1)
  s.reset()
  expect(status(s, 'c02')).toBe('scheduled')
})
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement `seed.ts` and `store.ts`.** `getSnapshot` compares the raw stored string with the cached one and re-parses only when it differs; `update` and `transact` start from `getSnapshot()`. Write a freshly seeded or recovered state to storage at once. A valid state has `version === 1` and array `children` and `attendance`. `subscribe` also listens for the window `storage` event when `window` exists. If a write fails, keep serving the in-memory state.
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add sample data and persistent store`

### Task 5: App shell, demo login and demo controls

**Files:**
- Create: `playwright.config.ts`, `src/lib/store/browser-store.ts`, `src/hooks/{use-app-state,use-now}.ts`, `src/components/{app-shell,demo-bar,child-avatar,status-badge}.tsx`, `src/app/{teacher,admin,parent,kiosk}/page.tsx`, `src/app/teacher/layout.tsx`, `src/app/not-found.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx`
- Test: `e2e/shell.spec.ts`, `e2e/helpers.ts`

**Interfaces:**
- Consumes: `createStore`, `createSeed`, `ensureDay`, `resolveNow`, `STATUS_STYLES`
- Produces: `store: Store` (safe to import on the server; reading `window.localStorage` is wrapped in try); `useAppState(): AppState | null` (null on server); `useNow(): Date | null` (ticks each second, applies `clockOverride`, calls `ensureDay` through `store.update`); `<StatusBadge status />`; `<ChildAvatar childId name size? />` (inline SVG face, colours derived from the id); `<AppShell role="teacher"|"admin"|"parent">`; `openAt(page, path, time = '2026-11-26T09:00:00+08:00')` in `e2e/helpers.ts`, which calls `page.clock.setFixedTime` then `page.goto`

**UI contract:** Home links: "Demo as Centre Admin", "Demo as Teacher", "Demo as Parent", "Open Attendance Kiosk". Page `h1`s: "My Classroom", "Admin Portal", "Parent Portal", "Attendance Kiosk". A navigation named "Switch role" links Admin, Teacher, Parent, Kiosk. The demo bar is labelled "Demo mode" and has a select "Simulated time" (Real time, 08:30, 17:55, 18:10, 18:40) and a "Reset demo data" button with a confirm dialog whose action is "Reset". Teacher navigation: My Classroom, Attendance, Child Profiles, Incidents (sidebar from 1024px, bottom bar below). Admin and Parent say which milestone brings them.

- [ ] **Step 1: Install Playwright:** `npm i -D @playwright/test && npx playwright install chromium`. Config: `testDir: 'e2e'`, `timezoneId: 'Asia/Kuala_Lumpur'`, web server `npm run dev` on port 3000 with `reuseExistingServer: true`. Add script `"e2e": "playwright test"`.
- [ ] **Step 2: Write the failing spec**

```ts
test('demo login reaches every interface', async ({ page }) => {
  for (const [link, heading] of [['Demo as Teacher', 'My Classroom'], ['Demo as Centre Admin', 'Admin Portal'],
    ['Demo as Parent', 'Parent Portal'], ['Open Attendance Kiosk', 'Attendance Kiosk']]) {
    await openAt(page, '/')
    await page.getByRole('link', { name: link }).click()
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  }
})
test('switches role in one click', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('navigation', { name: 'Switch role' }).getByRole('link', { name: 'Parent' }).click()
  await expect(page).toHaveURL(/\/parent$/)
})
test('keeps the simulated time until reset', async ({ page }) => {
  await openAt(page, '/teacher')
  const time = page.getByRole('combobox', { name: 'Simulated time' })
  await time.click()
  await page.getByRole('option', { name: '18:40' }).click()
  await page.reload()
  await expect(time).toContainText('18:40')
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(time).toContainText('Real time')
})
```

- [ ] **Step 3: Run `npm run e2e -- shell`.** Expected: FAIL.
- [ ] **Step 4: Implement the files.** Invoke the `frontend-design` skill first and keep to the spec's design system.
- [ ] **Step 5: Run `npm run e2e -- shell && npm run build`.** Expected: PASS, no hydration warnings in the browser console.
- [ ] **Step 6: Commit** `feat: add app shell and demo controls`

### Task 6: Teacher classroom dashboard

**Files:**
- Create: `src/components/attendance/{child-card,confirm-attendance-dialog}.tsx`
- Modify: `src/app/teacher/page.tsx`
- Test: `e2e/teacher.spec.ts`

**Interfaces:**
- Consumes: Task 3 functions, `store.transact`, `store.update`, `useAppState`, `useNow`, `StatusBadge`, `ChildAvatar`
- Produces: `type AttendanceMode = 'in' | 'out'`; `<ConfirmAttendanceDialog childId mode onClose onDone(result) />` (open when `childId` is not null; commits through `store.transact`; for `out` shows `describeOvertime`; confirm button disables on first press; errors appear in an element with role `alert`)

**UI contract:** Greeting and date, classroom select labelled "Classroom" (saved to `activeClassroomId`), four stat tiles `data-testid="stat-<status>"`, tabs "All", "Checked in", "Scheduled", "Checked out", "Absent", and a card grid (`data-testid="child-card-<id>"`) showing avatar, name, badge and relevant time. Card buttons by status: scheduled "Check in {name}" and "Mark {name} absent"; checked in "Check out {name}"; absent "Check in {name}"; checked out none. Dialog title "Check in {name}?" or "Check out {name}?", buttons "Confirm check-in" or "Confirm check-out". Success toast "{name} checked in", "{name} checked out" or "{name} marked absent", each with "Undo". Empty filter text "No children are {tab label in lower case}."

- [ ] **Step 1: Write the failing spec**

```ts
const stat = (page: Page, s: string) => page.getByTestId(`stat-${s}`)
const card = (page: Page, id: string) => page.getByTestId(`child-card-${id}`)
async function checkInSofia(page: Page) {
  await page.getByRole('button', { name: 'Check in Sofia' }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()
}

test('shows the classroom at a glance', async ({ page }) => {
  await openAt(page, '/teacher')
  for (const [s, n] of [['checked_in', '7'], ['scheduled', '3'], ['checked_out', '1'], ['absent', '1']])
    await expect(stat(page, s)).toContainText(n)
})
test('checks a child in, persists and undoes', async ({ page }) => {
  await openAt(page, '/teacher')
  await checkInSofia(page)
  await expect(card(page, 'c02')).toContainText('Checked in')
  await expect(stat(page, 'checked_in')).toContainText('8')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(card(page, 'c02')).toContainText('Scheduled')
  await checkInSofia(page)
  await page.reload()
  await expect(card(page, 'c02')).toContainText('Checked in')
})
test('shows overtime before confirming a late check-out', async ({ page }) => {
  await openAt(page, '/teacher', '2026-11-26T18:40:00+08:00')
  await page.getByRole('button', { name: 'Check out Aiman' }).click()
  await expect(page.getByRole('dialog')).toContainText('2 × RM 5.00 = RM 10.00')
  await page.getByRole('button', { name: 'Confirm check-out' }).click()
  await expect(card(page, 'c01')).toContainText('Checked out')
})
test('marks absent and filters', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Mark Arjun absent' }).click()
  await page.getByRole('tab', { name: 'Absent' }).click()
  await expect(page.getByTestId(/^child-card-/)).toHaveCount(2)
})
test('remembers the classroom and explains an empty filter', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('combobox', { name: 'Classroom' }).click()
  await page.getByRole('option', { name: 'Sunflowers' }).click()
  await page.reload()
  await expect(stat(page, 'checked_in')).toContainText('5')
  await page.getByRole('tab', { name: 'Checked out' }).click()
  await expect(page.getByText('No children are checked out.')).toBeVisible()
})
test('updates a second tab without reload', async ({ page, context }) => {
  await openAt(page, '/teacher')
  const other = await context.newPage()
  await openAt(other, '/teacher')
  await checkInSofia(page)
  await expect(card(other, 'c02')).toContainText('Checked in')
})
```

- [ ] **Step 2: Run `npm run e2e -- teacher`.** Expected: FAIL.
- [ ] **Step 3: Implement the dashboard and both components.**
- [ ] **Step 4: Run `npm run e2e -- teacher && npm run build`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add teacher classroom dashboard`

### Task 7: Simulated QR scanning

**Files:**
- Create: `src/components/attendance/qr-scan-dialog.tsx`
- Modify: `src/app/teacher/page.tsx`
- Test: `e2e/qr.spec.ts`

**Interfaces:**
- Consumes: `AttendanceMode`, `ConfirmAttendanceDialog`, `checkIn`, `checkOut`, `attendanceErrorMessage`
- Produces: `<QrScanDialog open mode onClose onScan(childId) />`. It checks eligibility by calling `checkIn` or `checkOut` on the current state without committing; an ineligible or unknown badge shows the message in an `alert` and does not call `onScan`.

**UI contract:** Teacher buttons "Scan check-in" and "Scan check-out". The dialog says "Simulated scanner. No camera is used.", shows a decorative inline SVG QR frame, and lists buttons "Scan {name}'s badge" for the active classroom plus "Scan unknown badge".

- [ ] **Step 1: Write the failing spec**

```ts
test('scan leads to confirmation and check-in', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Scan check-in' }).click()
  await expect(page.getByText('Simulated scanner. No camera is used.')).toBeVisible()
  await page.getByRole('button', { name: "Scan Sofia's badge" }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()
  await expect(page.getByTestId('child-card-c02')).toContainText('Checked in')
})
test('rejects duplicate and unknown badges', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Scan check-in' }).click()
  // scoped to the dialog: Next.js adds its own role="alert" route announcer
  const alert = page.getByRole('dialog').getByRole('alert')
  await page.getByRole('button', { name: "Scan Aiman's badge" }).click()
  await expect(alert).toHaveText('Aiman is already checked in.')
  await page.getByRole('button', { name: 'Scan unknown badge' }).click()
  await expect(alert).toHaveText('This badge does not match a child.')
})
```

- [ ] **Step 2: Run `npm run e2e -- qr`.** Expected: FAIL.
- [ ] **Step 3: Implement the dialog and wire both buttons.**
- [ ] **Step 4: Run `npm run e2e -- qr teacher`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add simulated QR scanning`

### Task 8: Attendance kiosk

**Files:**
- Modify: `src/app/kiosk/page.tsx`
- Test: `e2e/kiosk.spec.ts`

**Interfaces:**
- Consumes: `useNow`, `useAppState`, `ConfirmAttendanceDialog`, `QrScanDialog`, `ChildAvatar`, `formatTime`

**UI contract:** Full screen, no app navigation except a small "Exit kiosk" link and the demo bar. Home: `h1` "Attendance Kiosk", centre and classroom name, large clock, long date, "Check In" and "Check Out" (64px or taller). Choosing one shows "Scan QR code", a grid of child buttons named by the child (ineligible ones disabled with their status label) and "Back". Success screen: heading "{name} is checked in" or "{name} is checked out", the time, overtime line for check-out, "Done". Returns home 6 s after success and after 30 s without input. No allergy, contact or undo controls.

- [ ] **Step 1: Write the failing spec**

```ts
test('checks in by selecting a child, then returns home', async ({ page }) => {
  await openAt(page, '/kiosk')
  await expect(page.getByText('9:00 AM')).toBeVisible()
  await expect(page.getByText('Taska Pelangi Ceria')).toBeVisible()
  const start = page.getByRole('button', { name: 'Check In', exact: true })
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(64)
  await start.click()
  await expect(page.getByRole('button', { name: /^Aiman/ })).toBeDisabled()
  await page.getByRole('button', { name: /^Sofia/ }).click()
  await page.getByRole('button', { name: 'Confirm check-in' }).click()
  await expect(page.getByRole('heading', { name: 'Sofia is checked in' })).toBeVisible()
  await expect(start).toBeVisible({ timeout: 10_000 })
})
test('shows overtime on a late QR check-out', async ({ page }) => {
  await openAt(page, '/kiosk', '2026-11-26T18:40:00+08:00')
  await page.getByRole('button', { name: 'Check Out', exact: true }).click()
  await page.getByRole('button', { name: 'Scan QR code' }).click()
  await page.getByRole('button', { name: "Scan Aiman's badge" }).click()
  await page.getByRole('button', { name: 'Confirm check-out' }).click()
  await expect(page.getByText('2 × RM 5.00 = RM 10.00')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0)
})
test('returns home when idle and hides private details', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-26T09:00:00+08:00') })
  await page.goto('/kiosk')
  await page.getByRole('button', { name: 'Check In', exact: true }).click()
  await expect(page.getByText('Peanuts')).toHaveCount(0)
  await expect(page.getByText(/012-000/)).toHaveCount(0)
  await page.clock.runFor(31_000)
  await expect(page.getByRole('button', { name: 'Check In', exact: true })).toBeVisible()
})
```

- [ ] **Step 2: Run `npm run e2e -- kiosk`.** Expected: FAIL.
- [ ] **Step 3: Implement the kiosk** as one page with a `home | choose | success` screen state; clear both timers on screen change.
- [ ] **Step 4: Run `npm run e2e && npm run build`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add attendance kiosk`

### Task 9: Child profiles and attendance history

**Files:**
- Create: `src/app/teacher/{children,attendance}/page.tsx`, `src/app/teacher/children/[childId]/page.tsx`
- Modify: `src/lib/domain/attendance.ts`, `src/components/attendance/child-card.tsx` (name links to the profile)
- Test: `src/lib/domain/attendance.test.ts`, `e2e/records.spec.ts`

**Interfaces:**
- Produces: `getDayRows(state, classroomId: string, date: string, today: string): { child: Child; status: AttendanceStatus | 'no_record'; record: AttendanceRecord | undefined }[]` (a missing record is `scheduled` when `date === today`, otherwise `no_record`)

**UI contract:** Child Profiles: search labelled "Search children", empty text `No children match "{query}".` Profile: avatar, name, classroom, "Allergies" (or "None recorded"), "Care notes", "Emergency contact", attendance history; unknown id shows "Child not found". Attendance: date input labelled "Date" (default today) and a table of the active classroom; a checked-in record on a past date shows "No check-out"; a date with no records shows "No attendance recorded for this date." Read the route id with `useParams`.

- [ ] **Step 1: Write the failing tests**

```ts
it('lists a classroom day', () => {
  const s = must(checkIn(makeState(), 'c02', at(8, 0))).state
  expect(getDayRows(s, 'bluebirds', day, day).map((r) => r.status)).toEqual(['scheduled', 'checked_in'])
  expect(getDayRows(s, 'bluebirds', '2026-11-20', day).map((r) => r.status)).toEqual(['no_record', 'no_record'])
})
```

```ts
test('finds a child and shows care details', async ({ page }) => {
  await openAt(page, '/teacher/children')
  await page.getByLabel('Search children').fill('zzz')
  await expect(page.getByText('No children match "zzz".')).toBeVisible()
  await page.getByLabel('Search children').fill('Sof')
  await page.getByRole('link', { name: /Sofia/ }).click()
  await expect(page.getByText('Peanuts')).toBeVisible()
  await expect(page.getByText('Emergency contact')).toBeVisible()
})
test('handles an unknown child', async ({ page }) => {
  await openAt(page, '/teacher/children/nope')
  await expect(page.getByText('Child not found')).toBeVisible()
})
test('flags a missed check-out and an empty date', async ({ page }) => {
  await openAt(page, '/teacher/attendance')
  await expect(page.getByRole('table')).toBeVisible()
  await openAt(page, '/teacher/attendance', '2026-11-27T09:00:00+08:00')
  await page.getByLabel('Date').fill('2026-11-26')
  await expect(page.getByText('No check-out').first()).toBeVisible()
  await page.getByLabel('Date').fill('2026-01-01')
  await expect(page.getByText('No attendance recorded for this date.')).toBeVisible()
})
```

- [ ] **Step 2: Run `npm test && npm run e2e -- records`.** Expected: FAIL.
- [ ] **Step 3: Implement `getDayRows` and the three pages.**
- [ ] **Step 4: Run `npm test && npm run e2e -- records && npm run build`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add child profiles and attendance history`

### Task 10: Incident reporting

**Files:**
- Create: `src/lib/domain/incidents.ts`, `src/app/teacher/incidents/page.tsx`
- Modify: `src/app/teacher/children/[childId]/page.tsx` (list that child's incidents)
- Test: `src/lib/domain/incidents.test.ts`, `e2e/incidents.spec.ts`

**Interfaces:**
- Produces: `interface IncidentInput { childId: string; type: IncidentType; description: string; actionTaken: string }`; `createIncident(state, input: IncidentInput, at: Date): { ok: true; state: AppState; incident: Incident } | { ok: false; errors: Partial<Record<keyof IncidentInput, string>> }`

**UI contract:** selects labelled "Child" (active classroom, placeholder "Select") and "Type"; text areas labelled "What happened" and "Action taken"; button "Save report", which clears the form on success. Validation comes from `createIncident`, not the browser.

**Rules:** Text is trimmed, required, at most 500 characters. Messages: "Choose a child", "Describe what happened", "Record the action taken", "Keep this under 500 characters". Newest first. Id from `crypto.randomUUID()`.

- [ ] **Step 1: Write the failing tests**

```ts
const input = { childId: 'c02', type: 'injury' as const, description: ' Grazed knee ', actionTaken: 'Cleaned and covered' }
it('saves a trimmed report, newest first', () => {
  const a = createIncident(makeState(), input, new Date(2026, 10, 26, 10, 0))
  if (!a.ok) throw new Error()
  expect(a.incident.description).toBe('Grazed knee')
  expect(a.state.incidents[0]).toBe(a.incident)
})
it('rejects missing and oversized fields', () => {
  const r = createIncident(makeState(), { ...input, childId: '', description: '  ', actionTaken: 'x'.repeat(501) }, new Date())
  expect(r).toEqual({ ok: false, errors: { childId: 'Choose a child', description: 'Describe what happened', actionTaken: 'Keep this under 500 characters' } })
})
```

```ts
test('validates, saves and shows an incident', async ({ page }) => {
  await openAt(page, '/teacher/incidents')
  await page.getByRole('button', { name: 'Save report' }).click()
  await expect(page.getByText('Choose a child')).toBeVisible()
  await page.getByRole('combobox', { name: 'Child' }).click()
  await page.getByRole('option', { name: 'Sofia' }).click()
  await page.getByLabel('What happened').fill('Grazed knee')
  await page.getByLabel('Action taken').fill('Cleaned and covered')
  await page.getByRole('button', { name: 'Save report' }).click()
  await page.reload()
  await expect(page.getByText('Grazed knee')).toBeVisible()
  await openAt(page, '/teacher/children/c02')
  await expect(page.getByText('Grazed knee')).toBeVisible()
})
```

- [ ] **Step 2: Run `npm test && npm run e2e -- incidents`.** Expected: FAIL.
- [ ] **Step 3: Implement the rule, the form (type select labelled "Type", default Injury) and the list** with empty text "No incidents recorded."
- [ ] **Step 4: Run `npm test && npm run e2e -- incidents && npm run build`.** Expected: PASS.
- [ ] **Step 5: Commit** `feat: add incident reporting`

### Task 11: Responsive polish and review checkpoint

**Files:**
- Create: `e2e/responsive.spec.ts`, `README.md`
- Modify: any screen the checks fail on

- [ ] **Step 1: Write the spec**

```ts
const paths = ['/', '/teacher', '/teacher/children', '/teacher/children/c02', '/teacher/attendance', '/teacher/incidents', '/kiosk']
for (const width of [390, 768, 1280]) for (const path of paths)
  test(`${path} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await openAt(page, path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    const name = path === '/' ? 'home' : path.slice(1).replaceAll('/', '_')
    await page.screenshot({ path: `../docs/screenshots/${name}-${width}.png`, fullPage: true })
  })
test('check-in works by keyboard', async ({ page }) => {
  await openAt(page, '/teacher')
  await page.getByRole('button', { name: 'Check in Sofia' }).press('Enter')
  await page.getByRole('button', { name: 'Confirm check-in' }).press('Enter')
  await expect(page.getByTestId('child-card-c02')).toContainText('Checked in')
})
```

- [ ] **Step 2: Run `npm run e2e -- responsive`** and fix failures until it passes.
- [ ] **Step 3: Review every screenshot** against the spec's design system and the reference images in `docs/reference/` if present. Fix overlaps, clipped text, small targets and missing states.
- [ ] **Step 4: Write `README.md`:** how to run (`npm install`, `npm run build`, `npm start`, open `http://localhost:3000`), that everything is simulated, and a 60-second demo script: reset data, teacher check-in, kiosk check-out at 18:40 showing RM 10.00.
- [ ] **Step 5: Run `npm run lint && npm test && npm run e2e && npm run build`.** Expected: all pass.
- [ ] **Step 6: Commit** `feat: polish teacher portal and kiosk`
- [ ] **Step 7: Stop.** Show the screenshots to the user and get approval before planning Milestone 2.
