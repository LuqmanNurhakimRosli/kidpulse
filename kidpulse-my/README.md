# KidPulse MY (prototype)

A clickable childcare management prototype for TASKA and TADIKA centres, with an admin portal, a teacher portal, a parent portal and an attendance kiosk.

**Everything is simulated.** There is no backend, login, camera, payment gateway or document reading. All names and numbers are fictional and are saved only in the browser. Screens are not access-controlled: switching role is one click, on purpose.

## Run it

Built and tested with Node 24.

```bash
npm install
npm run build
npm start
```

Open <http://localhost:3100>. The app needs no internet connection once built (the build downloads the font).

## Checks

| Command | What it does |
|---|---|
| `npm test` | Rules: attendance, overtime, billing, registration, storage |
| `npm run lint` | Code style |
| `npm run e2e` | Browser tests; also saves screenshots to `../docs/screenshots` |
| `npm run mockups` | Front, angled, side, top and rear device views to `../docs/mockups` |

First time only: `npx playwright install chromium`. Browser tests build and start the app themselves, so stop `npm start` first.

## For the presentation

See [`../docs/demo-script.md`](../docs/demo-script.md).

## Where things are

| Folder | Contents |
|---|---|
| `src/lib/domain` | All rules, with tests. Change behaviour here. |
| `src/lib/store` | Sample data and browser storage |
| `src/app` | One folder per portal |
| `src/components` | Shared screens and controls |
