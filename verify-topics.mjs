/**
 * verify-topics.mjs —— 主题速览页（/topics）验收（批次 37）
 * ---------------------------------------------------------------------------
 * 十项：从主页进得去 / 六个主题块 / 每块 ≥10 条 / 总入口数够 / 点开条目开抽屉 /
 * ESC 只关抽屉 / /codex 有回主题页的入口 / 无异常。
 */
import puppeteer from 'puppeteer-core'

const BASE = process.env.APP_URL ?? 'http://localhost:5180'
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--no-sandbox', '--force-device-scale-factor=1'],
  defaultViewport: { width: 1440, height: 900 },
})
const page = await browser.newPage()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))

const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' :: ' + detail : ''}`)
}

try {
  /* 1. 入口：主页顶栏 */
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' })
  await sleep(500)
  const nav = await page.evaluate(() =>
    [...document.querySelectorAll('.app-nav')].map((n) => ({ text: n.textContent.trim(), href: n.getAttribute('href') })),
  )
  check('主页顶栏有「主题」入口', nav.some((n) => n.text === '主题' && n.href === '/topics'), JSON.stringify(nav))

  await page.evaluate(() => {
    const link = [...document.querySelectorAll('.app-nav')].find((n) => n.textContent.trim() === '主题')
    link?.click()
  })
  await sleep(600)
  check('点入口进入 /topics', page.url().endsWith('/topics'), page.url())

  /* 2. 六个主题块，每块 ≥10 条 */
  const sections = await page.evaluate(() =>
    [...document.querySelectorAll('.topic-block')].map((block) => ({
      name: block.querySelector('.topic-name')?.textContent?.trim() ?? '',
      items: block.querySelectorAll('.topic-row').length,
      first: block.querySelector('.topic-entry-name')?.textContent?.trim() ?? '',
    })),
  )
  check('渲染 6 个主题块', sections.length === 6, sections.map((s) => s.name).join('/'))
  check(
    '每个主题至少 10 条入口',
    sections.every((s) => s.items >= 10),
    sections.map((s) => `${s.name}:${s.items}`).join(' '),
  )
  const totalRows = sections.reduce((n, s) => n + s.items, 0)
  check('入口总数 ≥ 80（全部来自既有条目）', totalRows >= 80, String(totalRows))
  check(
    '每条入口都渲染出条目名（没有挂空的 id）',
    await page.evaluate(() =>
      [...document.querySelectorAll('.topic-row')].every((r) => (r.querySelector('.topic-entry-name')?.textContent ?? '').trim().length > 0),
    ),
  )

  /* 3. 点条目开抽屉 */
  await page.evaluate(() => {
    const hit = [...document.querySelectorAll('.topic-row')].find((r) => /王安石变法/.test(r.textContent))
    hit?.click()
  })
  await sleep(700)
  const drawer = await page.evaluate(() => ({
    open: Boolean(document.querySelector('.codex-drawer')),
    name: document.querySelector('.codex-drawer .codex-name')?.textContent?.trim() ?? '',
    stillTopics: Boolean(document.querySelector('.topics-page')),
  }))
  check('点条目打开档案抽屉且本页仍在', drawer.open && drawer.name === '王安石变法' && drawer.stillTopics, drawer.name)

  await page.keyboard.press('Escape')
  await sleep(500)
  check('ESC 只关抽屉、留在 /topics', page.url().endsWith('/topics') && !(await page.$('.codex-drawer')), page.url())

  /* 4. /codex 头部的回链 */
  await page.goto(`${BASE}/codex`, { waitUntil: 'networkidle2' })
  await sleep(400)
  const back = await page.evaluate(() =>
    [...document.querySelectorAll('.codex-index-topics')].map((n) => ({ text: n.textContent.trim(), href: n.getAttribute('href') })),
  )
  check('/codex 头部有「主题速览」入口', back.some((b) => b.text === '主题速览' && b.href === '/topics'), JSON.stringify(back))

  check('全程无 JS 异常 / console.error', errors.length === 0, errors.slice(0, 2).join(' | '))
} finally {
  const passed = results.filter((r) => r.pass).length
  console.log(`\n===== ${passed}/${results.length} passed =====`)
  await browser.close()
  if (passed !== results.length) process.exitCode = 1
}
