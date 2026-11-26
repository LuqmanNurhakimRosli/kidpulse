# KidPulse MY (prototype)

A clickable childcare management prototype for TASKA and TADIKA centres. **Everything is simulated**: there is no backend, login, camera, payment gateway or document reading. All names and numbers are fictional and are saved only in the browser.

## Run it

```bash
npm install
npm run build
npm start
```

Open <http://localhost:3100>.

For development use `npm run dev`. Checks: `npm test`, `npm run lint`, `npm run e2e` (first time: `npx playwright install chromium`; it builds and starts the app, so stop `npm start` before running it).

## 60-second demo

1. Press **Reset demo data** in the top bar.
2. **Demo as Teacher**: check in Sofia.
3. Set **Simulated time** to **18:40**.
4. Open **Kiosk**, choose **Check Out**, pick Aiman: the screen shows RM 10.00 overtime.
