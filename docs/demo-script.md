# KidPulse MY demonstration script

Target: 1 minute 15 seconds. Practise with a stopwatch.

## Before you start
1. In `kidpulse-my/`, run `npm install` and `npm run build` (first time, or after any change), then `npm start`. Open <http://localhost:3100>.
2. Press **Reset demo data** and confirm. Check that **Simulated time** says **Real time**.
3. Present between 8:00 AM and 5:30 PM if you can. Outside those hours, choose **08:30** under Simulated time first.
4. Use one browser window, zoomed so the back row can read it.

## The steps

| # | Click | Say | Time |
|---|---|---|---|
| 1 | **Demo as Centre Admin** | "The centre sees who is present, who is not in yet, and what needs attention." Point at the number present. | 0:10 |
| 2 | **Teacher**, then **Check in** on Sofia, **Confirm check-in** | "A teacher records arrival in two taps." | 0:15 |
| 3 | **Admin** | "The count has already gone up by one." | 0:05 |
| 4 | **Parent** | "Sofia's parent sees the child is at the centre, with the time." | 0:10 |
| 5 | Simulated time **18:40**; **Kiosk**, **Check Out**, **Sofia**, **Confirm check-out** | "A late pick-up shows its own calculation: 2 blocks of 15 minutes at RM 5." | 0:20 |
| 6 | **Exit kiosk**, **Demo as Parent**, **Payments**, **Pay** on Late pick-up, **Pay now** | "The fee appears on the invoice and is paid, with a receipt." | 0:20 |

The table adds to 1:20. To fit 1:15, drop step 3. The course plan allows this demo up to 1:30, but the whole pitch must finish under 4:45.

The kiosk opens on the **Bluebirds** classroom, where Sofia is.

The late pick-up invoice also holds the sample fee from two days ago, so it normally reads **RM 20.00** (RM 10.00 if that day fell in the previous month).

## Say this honestly
- It is a prototype with fictional data. Scanning, document reading and payments are simulated.
- The fee of RM 5 per 15 minutes is an example rule. Do not present it as agreed with a centre unless it has been.
- Do not describe any of this as tested with real parents or staff unless that testing happened.

## If something goes wrong
- A wrong tap in the teacher portal: press **Undo** on the message straight away.
- A wrong tap at the kiosk: there is no Undo, by design. Press **Reset demo data** and start again.
- A blank or odd screen: reload the page. Your data is kept.
- Have the screenshots in `docs/screenshots/` and the device views in `docs/mockups/` ready as a backup.
