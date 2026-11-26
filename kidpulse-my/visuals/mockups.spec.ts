import { test, type Browser } from '@playwright/test'

/*
 * Multi-angle device views for the report, drawn as real 3D boxes so every angle
 * agrees: front, angled, side, top and rear, written to docs/mockups/.
 */

interface Device {
  name: 'phone' | 'tablet'
  path: string
  screen: { width: number; height: number }
  depth: number
  bezel: number
  radius: number
  stand: boolean
}

const DEVICES: Device[] = [
  { name: 'phone', path: '/parent', screen: { width: 390, height: 844 }, depth: 40, bezel: 14, radius: 54, stand: false },
  { name: 'tablet', path: '/kiosk', screen: { width: 1024, height: 768 }, depth: 36, bezel: 34, radius: 46, stand: true },
]

const VIEWS = {
  front: { transform: 'none', perspective: 'none', label: 'Front view' },
  angled: { transform: 'rotateX(-10deg) rotateY(-32deg)', perspective: '3200px', label: 'Angled view' },
  side: { transform: 'rotateY(-90deg)', perspective: 'none', label: 'Side view' },
  top: { transform: 'rotateX(-90deg)', perspective: 'none', label: 'Top view' },
  rear: { transform: 'rotateY(180deg)', perspective: 'none', label: 'Rear view' },
}

async function capture(browser: Browser, device: Device) {
  const context = await browser.newContext({
    viewport: device.screen, deviceScaleFactor: 2, timezoneId: 'Asia/Kuala_Lumpur', baseURL: 'http://localhost:3100',
  })
  const page = await context.newPage()
  const today = new Date()
  today.setHours(9, 0, 0, 0)
  await page.clock.setFixedTime(today)
  await page.goto(device.path)
  await page.getByRole('heading', { level: 1 }).waitFor()
  if (device.name === 'phone') await page.getByRole('button', { name: 'Aiman' }).click()
  // The demo controls are not part of the product.
  await page.addStyleTag({ content: '[aria-label="Demo mode"] { display: none !important }' })
  const image = await page.screenshot()
  await context.close()
  return `data:image/png;base64,${image.toString('base64')}`
}

function scene(device: Device, view: keyof typeof VIEWS, screen: string) {
  const { depth: d, bezel, radius } = device
  const w = device.screen.width + bezel * 2
  const h = device.screen.height + bezel * 2
  const face = (name: string, width: number, height: number, transform: string, style: string, content = '') =>
    `<div class="${name}" style="position:absolute;left:${(w - width) / 2}px;top:${(h - height) / 2}px;width:${width}px;height:${height}px;transform:${transform};backface-visibility:hidden;${style}">${content}</div>`
  const metal = 'background:linear-gradient(90deg,#3a4557,#6b778c 45%,#3a4557);'
  const port = (width: number, height: number) =>
    `<span style="position:absolute;left:50%;top:50%;width:${width}px;height:${height}px;transform:translate(-50%,-50%);border-radius:9px;background:#151b26"></span>`
  // Side and edge faces stop short of the rounded corners.
  const edgeH = h - radius
  const edgeW = w - radius

  const faces = [
    face('front', w, h, `translateZ(${d / 2}px)`, `background:#111722;border-radius:${radius}px;`,
      `<img src="${screen}" style="position:absolute;left:${bezel}px;top:${bezel}px;width:${device.screen.width}px;height:${device.screen.height}px;border-radius:${radius - bezel}px">`),
    face('back', w, h, `rotateY(180deg) translateZ(${d / 2}px)`, `background:linear-gradient(150deg,#3d70b5,#245b9e 45%,#163b68);border-radius:${radius}px;display:flex;align-items:flex-start;justify-content:center;`,
      `<div style="margin-top:${h * (device.stand ? 0.2 : 0.4)}px;text-align:center;color:#fff;font:800 ${device.name === 'phone' ? 34 : 54}px system-ui">KidPulse MY<div style="font:600 ${device.name === 'phone' ? 16 : 24}px system-ui;opacity:.75;margin-top:10px">${device.stand ? 'Attendance kiosk' : 'Parent app'}</div></div>
       <span style="position:absolute;top:34px;left:34px;width:44px;height:44px;border-radius:50%;background:#0b1220;box-shadow:0 0 0 7px #2c3a52"></span>`),
    face('right', d, edgeH, `rotateY(90deg) translateZ(${w / 2}px)`, metal, port(d * 0.35, 90)),
    face('left', d, edgeH, `rotateY(-90deg) translateZ(${w / 2}px)`, metal),
    face('top', edgeW, d, `rotateX(90deg) translateZ(${h / 2}px)`, metal, port(70, d * 0.3)),
    face('bottom', edgeW, d, `rotateX(-90deg) translateZ(${h / 2}px)`, metal, port(110, d * 0.35)),
  ]

  if (device.stand) {
    const legH = h * 0.62
    const leg = `translateY(${h * 0.19}px) translateZ(${-d / 2 - legH * 0.2}px) rotateX(22deg)`
    // The kickstand: two faces plus an edge, so it shows from the rear and from the side.
    faces.push(
      face('stand', w * 0.42, legH, `${leg} rotateY(180deg)`, 'background:linear-gradient(180deg,#111a2b,#2c3a52 8%,#3a4a68);border-radius:18px;'),
      face('stand-edge', legH * 0.4, legH, `translateY(${h * 0.19}px) translateX(${w * 0.21}px) translateZ(${-d / 2 - legH * 0.2}px) rotateY(90deg)`, '',
        // Side profile: hinged against the back at the top, resting away from it at the bottom.
        '<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><polygon points="0,0 0,13 90,100 100,100" fill="#222d40"/></svg>'),
    )
  }

  const { transform, perspective, label } = VIEWS[view]
  const boxW = Math.max(w, h) + 360
  const boxH = Math.max(h, 700) + 260
  return `<!doctype html><body style="margin:0;width:${boxW}px;height:${boxH}px;background:#f8fafc;position:relative;perspective:${perspective};font-family:system-ui">
    <p style="position:absolute;left:48px;top:20px;font:800 34px system-ui;color:#163b68">${label}: ${device.stand ? 'kiosk tablet' : 'parent phone'}</p>
    <div style="position:absolute;left:${(boxW - w) / 2}px;top:${(boxH - h) / 2 + 30}px;width:${w}px;height:${h}px;transform-style:preserve-3d;transform:${transform}">${faces.join('')}</div>
  </body>`
}

for (const device of DEVICES) {
  test(`${device.name} views`, async ({ browser }) => {
    const screen = await capture(browser, device)
    for (const view of Object.keys(VIEWS) as (keyof typeof VIEWS)[]) {
      const html = scene(device, view, screen)
      const [width, height] = [...html.matchAll(/(?:width|height):(\d+)px/g)].slice(0, 2).map((m) => Number(m[1]))
      const page = await browser.newPage({ viewport: { width, height } })
      await page.setContent(html, { waitUntil: 'load' })
      await page.screenshot({ path: `../docs/mockups/${device.name}-${view}.png` })
      await page.close()
    }
  })
}
