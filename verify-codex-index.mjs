/**
 * verify-codex-index.mjs —— 档案总目（/codex）交互验收
 * ===========================================================================
 * 这一页解决的是「359 条只能顺链子点」的问题，所以验收也要盯**检索行为**而不是装饰：
 *   1. 主页顶栏进得去（/codex），顶栏提示跟着变；
 *   2. 总数与生成物一致（codex.entries.json 的条目数）；
 *   3. 默认排序是通史顺序（周在前、帝王在战役之前），不是拼音字典；
 *   4. 搜「井陉」能召回楚漢与战国的条目，且名字命中排在正文命中之前；
 *   5. 类型 / 朝代筛选真的收窄，且计数跟着变；
 *   6. 点一行 = 开抽屉（唯一阅读界面），ESC 只关抽屉、不离开本页；
 *   7. 搜索框内 ESC 先清空搜索，再 ESC 才回主页；
 *   8. 全程无 pageerror / console.error；
 *   9. 事件注解（批次 27）：搜事件名 / 注解正文都能命中，点开落到所属君主档案并高亮那一行。
 *      注解不并进「共 N 条」——它不是条目，是条目内部的时间线行；
 *  10. 检索打磨（批次 28）：命中词高亮、注解行 ↔ 同名条目的双向互链、
 *      同一君主连点两条事件也重新高亮（此前 store 早退会让高亮不刷新）。
 */
import { readFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'

const BASE = process.env.APP_URL ?? 'http://localhost:5180'
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const EXPECTED = JSON.parse(readFileSync('src/data/codex.entries.json', 'utf8')).entries.length
const NOTES = JSON.parse(readFileSync('src/data/event-notes.json', 'utf8'))
const NOTE_TOTAL = Object.keys(NOTES).filter((key) => key !== '_readme').length

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--no-sandbox', '--force-device-scale-factor=1'],
  defaultViewport: { width: 1440, height: 900 },
})
const page = await browser.newPage()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const results = []
const errors = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass })
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' :: ' + detail : ''}`)
}

page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
})

const rows = () =>
  page.evaluate(() =>
    [...document.querySelectorAll('.codex-row')].map((r) => ({
      kind: r.querySelector('.codex-row-kind')?.textContent?.trim() ?? '',
      name: r.querySelector('.codex-row-name')?.textContent?.trim() ?? '',
      meta: r.querySelector('.codex-row-meta')?.textContent?.trim() ?? '',
    })),
  )
const count = () => page.evaluate(() => document.querySelector('.codex-index-count')?.textContent?.trim() ?? '')
const typeSearch = async (text) => {
  await page.click('input[type="search"]')
  await page.evaluate(() => {
    const el = document.querySelector('input[type="search"]')
    el.value = ''
  })
  await page.type('input[type="search"]', text)
  await sleep(260)
}

try {
  /* ---------------- 1. 入口 ---------------- */
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' })
  await sleep(500)
  /* 顶栏现在有「主题」「档案总目」两个链接，按 href 精确选，别拿第一个当档案总目 */
  const nav = await page.$eval('.app-nav[href="/codex"]', (el) => ({
    text: el.textContent.trim(),
    href: el.getAttribute('href') ?? '',
  }))
  check('主页顶栏有「档案总目」入口', nav.text === '档案总目' && nav.href.endsWith('/codex'), `${nav.text} → ${nav.href}`)

  await page.click('.app-nav[href="/codex"]')
  await sleep(700)
  check('点入口进入 /codex', page.url().endsWith('/codex'), page.url())
  const phase = await page.$eval('.app-sub', (el) => el.textContent.trim())
  check('顶栏提示跟着换成 codex index', phase === 'codex index', phase)

  /* ---------------- 2. 总量 ---------------- */
  const headSub = await page.$eval('.codex-index-sub', (el) => el.textContent.replace(/\s+/g, ' ').trim())
  check('全库总量与生成物一致', headSub.includes(`全库 ${EXPECTED} 条`), `期望 ${EXPECTED}，页面「${headSub}」`)
  check(
    '事件注解总数与 event-notes.json 一致',
    headSub.includes(`事件注解 ${NOTE_TOTAL} 条可检索`),
    `期望 ${NOTE_TOTAL}，页面「${headSub}」`,
  )

  /* ---------------- 3. 默认排序 ---------------- */
  const first = (await rows()).slice(0, 3)
  check(
    '默认排序按通史顺序（周朝帝王在前）',
    first[0]?.kind === '帝王' && first[0]?.name.startsWith('周'),
    first.map((r) => `${r.kind}/${r.name}`).join(' · '),
  )

  /* ---------------- 4. 检索召回 ---------------- */
  await typeSearch('井陉')
  const hits = await rows()
  check('搜「井陉」有召回', hits.length > 0 && hits.length <= 12, `${hits.length} 条`)
  check(
    '搜「井陉」能同时命中楚漢与战国两条战役',
    hits.some((r) => r.name === '井陉破赵') && hits.some((r) => r.name === '秦灭赵'),
    hits.map((r) => r.name).slice(0, 4).join(' / '),
  )
  const countText = await count()
  check('检索结果计数与列表条数一致', countText.includes(`命中 ${hits.length} 条`), countText)

  /* ---------------- 4b. 事件注解检索（批次 27） ---------------- */
  /* 注解是「条目内部的时间线行」，不是条目：单独一段、单独计数，点开要落到所属君主档案 */
  await typeSearch('兴教门')
  const noteRows = await page.evaluate(() =>
    [...document.querySelectorAll('.codex-note-row')].map((r) => ({
      name: r.querySelector('.codex-row-name')?.textContent?.trim() ?? '',
      sub: r.querySelector('.codex-row-sub')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      meta: r.querySelector('.codex-row-meta')?.textContent?.trim() ?? '',
    })),
  )
  check(
    '搜事件名能命中「事件注解」段',
    noteRows.length === 1 && noteRows[0].name === '兴教门之变',
    JSON.stringify(noteRows),
  )
  check(
    '注解行带年份与所属君主',
    noteRows[0]?.sub.includes('926') && noteRows[0]?.sub.includes('后唐庄宗'),
    noteRows[0]?.sub ?? '(空)',
  )
  const noteCountText = await count()
  check('计数行同时报注解命中数（不并进条目数）', noteCountText.includes('事件注解 1 条'), noteCountText)

  await typeSearch('郭从谦')
  const byNoteName = await page.evaluate(() =>
    [...document.querySelectorAll('.codex-note-row')].map((r) => r.querySelector('.codex-row-name')?.textContent?.trim() ?? ''),
  )
  check('搜注解正文里的人名也能命中', byNoteName.includes('兴教门之变'), byNoteName.join(' / '))

  await typeSearch('兴教门')
  await page.evaluate(() => document.querySelector('.codex-note-row').click())
  await sleep(900)
  const noteJump = await page.evaluate(() => {
    const drawer = document.querySelector('.codex-drawer')
    const focus = drawer?.querySelector('.codex-event-item.is-focus')
    return {
      name: drawer?.querySelector('.codex-name')?.textContent?.trim() ?? '',
      focusId: focus?.getAttribute('data-event-id') ?? '',
      focusName: focus?.querySelector('.codex-event-name')?.textContent?.trim() ?? '',
      expanded: Boolean(focus?.querySelector('.codex-event-detail')),
    }
  })
  check('点注解行打开的是所属君主档案', noteJump.name === '后唐庄宗', noteJump.name)
  check(
    '命中的那一行被高亮并自动展开',
    noteJump.focusName === '兴教门之变' && noteJump.expanded && noteJump.focusId === 'ev_fdtangzhuangzong_xingjiao',
    `${noteJump.focusName} / expanded=${noteJump.expanded} / ${noteJump.focusId}`,
  )
  await page.keyboard.press('Escape')
  await sleep(520)

  /* ---------------- 4c. 检索打磨（批次 28） ---------------- */
  await typeSearch('兴教门')
  const marks = await page.evaluate(() =>
    [...document.querySelectorAll('.codex-note-row .codex-hl')].map((m) => m.textContent.trim()),
  )
  check('命中的词在结果里有高亮', marks.includes('兴教门'), marks.join(' / ') || '(无高亮)')

  await typeSearch('赤壁')
  const withLink = await page.evaluate(() =>
    [...document.querySelectorAll('.codex-note-item')].map((li) => ({
      name: li.querySelector('.codex-row-name')?.textContent?.trim() ?? '',
      link: li.querySelector('.codex-note-link')?.textContent?.trim() ?? '',
    })),
  )
  check(
    '事件名恰好是条目名时给出互链',
    withLink.some((r) => r.name.includes('赤壁') && r.link.includes('条目 · 赤壁之战')),
    JSON.stringify(withLink.slice(0, 3)),
  )

  await page.evaluate(() => document.querySelector('.codex-note-link').click())
  await sleep(760)
  const linkDrawerName = await page.evaluate(
    () => document.querySelector('.codex-drawer .codex-name')?.textContent?.trim() ?? '',
  )
  check('点互链打开的是条目本身', linkDrawerName === '赤壁之战', linkDrawerName)
  const backLink = await page.evaluate(() => ({
    head: document.querySelector('.codex-drawer .codex-annotations .codex-sec')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    owners: [...document.querySelectorAll('.codex-drawer .codex-annotations .codex-chip')].map((c) =>
      c.textContent.replace(/\s+/g, ' ').trim(),
    ),
  }))
  check(
    '条目抽屉能反查同名注解（条目 → 档案）',
    backLink.head.includes('档案里的同名注解') && backLink.owners.some((t) => t.includes('漢献帝')),
    `${backLink.head} :: ${backLink.owners.join(' / ')}`,
  )
  await page.keyboard.press('Escape')
  await sleep(520)

  /* 同一位君主连点两条事件：档案已经开着（store 早退，不重挂），也要重新聚焦 */
  await typeSearch('后唐庄宗')
  const twoRows = await page.evaluate(() =>
    [...document.querySelectorAll('.codex-note-row')]
      .slice(0, 2)
      .map((r) => r.getAttribute('data-event-id') ?? ''),
  )
  if (twoRows.length < 2 || !twoRows[0] || twoRows[0] === twoRows[1]) {
    check('同一君主有两条以上注解可点（前置）', false, JSON.stringify(twoRows))
  } else {
    await page.evaluate(() => document.querySelectorAll('.codex-note-row')[0].click())
    await sleep(720)
    await page.evaluate(() => document.querySelectorAll('.codex-note-row')[1].click())
    await sleep(760)
    const refocus = await page.evaluate(() => ({
      focusId: document.querySelector('.codex-drawer .codex-event-item.is-focus')?.getAttribute('data-event-id') ?? '',
      name: document.querySelector('.codex-drawer .codex-name')?.textContent?.trim() ?? '',
    }))
    check(
      '同一君主连点两条也能重新高亮',
      refocus.focusId === twoRows[1] && refocus.name === '后唐庄宗',
      `聚焦 ${refocus.focusId || '(无)'} / 期望 ${twoRows[1]} / 档案 ${refocus.name}`,
    )
    await page.keyboard.press('Escape')
    await sleep(520)
  }

  /* 名字命中优先于正文命中：搜「韩信」时第一条必须是人物「韩信」 */
  await typeSearch('韩信')
  const hanxin = (await rows())[0]
  check('名字命中排在正文命中之前', hanxin?.name === '韩信', hanxin?.name ?? '(空)')

  /* 事件名精确命中优先（批次 40）：搜事件全名时，事件条目必须排第一 */
  await typeSearch('王安石变法')
  const eventFirst = (await rows())[0]
  check('事件名精确命中排第一', eventFirst?.name === '王安石变法', eventFirst?.name ?? '(空)')

  /* ---------------- 5. 筛选 ---------------- */
  await page.evaluate(() => document.querySelector('.codex-index-clear')?.click())
  await sleep(220)
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.codex-filter')].find((b) => b.textContent.trim().startsWith('战役'))
    btn.click()
  })
  await sleep(280)
  const battleRows = await rows()
  check('类型筛选「战役」只剩战役', battleRows.length > 0 && battleRows.every((r) => r.kind === '战役'), `${battleRows.length} 条`)

  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.codex-filter')].find((b) => b.textContent.trim() === '明')
    btn.click()
  })
  await sleep(280)
  const mingRows = await rows()
  check(
    '叠加朝代筛选「明」后只剩明朝条目',
    mingRows.length > 0 && mingRows.every((r) => r.meta.startsWith('明')),
    `${mingRows.length} 条`,
  )

  /* ---------------- 6. 点行开抽屉 ---------------- */
  await page.evaluate(() => document.querySelectorAll('.codex-row')[0].click())
  await sleep(620)
  const drawer = await page.evaluate(() => ({
    open: Boolean(document.querySelector('.codex-drawer')),
    name: document.querySelector('.codex-drawer .codex-name')?.textContent?.trim() ?? '',
    stillIndex: Boolean(document.querySelector('.codex-index')),
  }))
  check('点一行打开抽屉且本页仍在', drawer.open && drawer.stillIndex, drawer.name)

  await page.keyboard.press('Escape')
  await sleep(520)
  const afterEsc = await page.evaluate(() => ({
    drawer: Boolean(document.querySelector('.codex-drawer')),
    url: location.pathname,
  }))
  check('ESC 只关抽屉，不离开 /codex', !afterEsc.drawer && afterEsc.url === '/codex', afterEsc.url)

  /* ---------------- 7. ESC 语义：先清搜索再回主页 ---------------- */
  await typeSearch('商鞅')
  await sleep(200)
  await page.focus('input[type="search"]')
  await page.keyboard.press('Escape')
  await sleep(280)
  const afterClear = await page.evaluate(() => ({
    value: document.querySelector('input[type="search"]')?.value ?? '',
    url: location.pathname,
  }))
  check('搜索框内 ESC 先清空关键词', afterClear.value === '' && afterClear.url === '/codex', `${afterClear.url} 值「${afterClear.value}」`)

  await page.keyboard.press('Escape')
  await sleep(620)
  check('再按 ESC 回到朝代主页', page.url().endsWith('/'), page.url())

  /* ---------------- 8. 键盘可达 ---------------- */
  await page.goto(`${BASE}/codex`, { waitUntil: 'networkidle2' })
  await sleep(400)
  const labelled = await page.evaluate(() => {
    const input = document.querySelector('input[type="search"]')
    return Boolean(input && input.getAttribute('aria-label'))
  })
  check('检索框有可读标签（aria-label）', labelled)

  const live = await page.evaluate(() => document.querySelector('.codex-index-count')?.getAttribute('aria-live'))
  check('结果计数是 aria-live（读屏能听到命中变化）', live === 'polite', String(live))

  /* ---------------- 8b. 白话桥（批次 41） ---------------- */
  await typeSearch('米价')
  await sleep(240)
  const bridge = await page.evaluate(() => ({
    count: document.querySelector('.codex-index-count')?.textContent?.trim() ?? '',
    names: [...document.querySelectorAll('.codex-index-bridge .codex-row-name')].map((e) => e.textContent.trim()),
  }))
  check(
    '0 命中时给白话建议，且不并进命中数',
    bridge.count.includes('命中 0 条') && bridge.names.includes('贞观之治'),
    JSON.stringify(bridge),
  )

  /* ---------------- 9. 无异常 ---------------- */
  check('全程无 JS 异常 / console.error', errors.length === 0, errors.slice(0, 2).join(' | '))
} finally {
  const passed = results.filter((r) => r.pass).length
  console.log(`\n===== ${passed}/${results.length} passed =====`)
  await browser.close()
  if (passed !== results.length) process.exitCode = 1
}
