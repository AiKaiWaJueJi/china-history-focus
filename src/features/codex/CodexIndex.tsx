/**
 * CodexIndex —— 档案总目（/codex）
 * ===========================================================================
 * 解决什么问题：359 条百科此前**只能顺着链子点**——用户想找「井陉」或「商鞅变法」，
 * 要么记得它在哪一朝的哪一条里，要么一路下钻碰运气。这一页把整个库摊平成一张可检索的表。
 *
 * 三条设计取舍：
 *   1. **纯前端检索**：359 条的内存文本索引，回车即出结果，不做后端、不加请求；
 *   2. **点行 = 开抽屉**：不在本页展开内容，保持「抽屉是唯一阅读界面」这一个心智模型
 *      （抽屉盖在本页之上，关掉就回到刚才的检索位置）；
 *   3. **按「命中位置」排序**：名字/别名命中优先于正文命中，避免搜「秦」时满屏都是正文里
 *      顺带提了一句秦的条目。
 *
 * 批次 27 补的一层：**事件注解也参与检索**（2026-12-05）。
 * 765 条「在位要事」原先只能顺着帝王档案往下翻，不知道属于谁就查不到；
 * 现在按事件名 / 君主名 / 注解正文都能命中，点开直接落到所属档案并高亮那一行。
 * 注解**不是条目**，所以不混进上面的表：它单独占一段，计数也不并进「共 N 条」。
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import type { CodexKind } from '../../core/codex'
import { KIND_LABEL } from '../../core/codex'
import { codexCounts, codexEntries } from '../../data/codex'
import { suggestByBridge } from '../../data/searchBridges'
import { buildCodexIndex, scoreEntry, stripMarkers, type IndexedEntry } from '../../data/codexSearch'
import { dataset } from '../../data'
import { formatYear } from '../../data/emperorData'
import { EVENT_SEARCH_TOTAL, searchEventNotes } from '../../data/eventSearch'
import { useCodexStore } from '../../store/useCodexStore'
import { requestEventFocus } from './eventFocus'
import './codex-index.css'

/** 类型筛选的展示顺序：先人（帝王/君主/政权/诸侯/人物），再事（战役），最后制度 */
const KIND_ORDER: CodexKind[] = ['emperor', 'regime', 'ruler', 'lord', 'character', 'battle', 'event', 'extra']

const KIND_HINT: Record<CodexKind, string> = {
  emperor: '时间轴上的帝王',
  ruler: '十国君主（不入中原帝系）',
  regime: '十国的政权',
  lord: '春秋诸侯',
  character: '战报里的人名',
  battle: '沙盘上的战役',
  event: '改变格局的大事',
  extra: '典制与典故',
}


/**
 * 默认排序键：先按主页朝代顺序（周→清），朝代内**帝王 → 诸侯 → 战役 → 人物 → 典制**，
 * 同组内按条目在生成物里的先后（帝王即世系顺序）。这样一进页面读到的就是「一部通史」，
 * 而不是按拼音乱序的字典，也不会让读者先撞见一堆战役条目。
 * 无朝代的条目统一排在最后。
 */
function buildOrder(dynRank: Map<string, number>): Map<string, number> {
  const order = new Map<string, number>()
  codexEntries.forEach((entry, i) => {
    const kind = KIND_ORDER.indexOf(entry.kind)
    const rank = entry.dynastyId ? dynRank.get(entry.dynastyId) : undefined
    order.set(entry.id, (rank === undefined ? 1e6 : rank) * 1e6 + kind * 1e4 + i)
  })
  return order
}


/**
 * 命中词高亮：只标**第一处**，返回节点而不是注入 HTML。
 * 只标一处是刻意的——几百行同时渲染时，满屏做全文替换既慢又晃眼。
 */
function highlight(text: string, keyword: string) {
  if (!keyword) return text
  const at = text.toLowerCase().indexOf(keyword)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <mark className="codex-hl">{text.slice(at, at + keyword.length)}</mark>
      {text.slice(at + keyword.length)}
    </>
  )
}

/** 高亮命中片段：只切出窗口，不做 DOM 级高亮（几百条同时渲染时更省） */
function snippet(text: string, keyword: string): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  const at = flat.toLowerCase().indexOf(keyword)
  if (at < 0) return flat.slice(0, 42)
  const from = Math.max(0, at - 14)
  return `${from > 0 ? '…' : ''}${flat.slice(from, from + 46)}${from + 46 < flat.length ? '…' : ''}`
}

export function CodexIndex() {
  const navigate = useNavigate()
  const openEntry = useCodexStore((s) => s.open)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [kind, setKind] = useState<CodexKind | 'all'>('all')
  const [dynasty, setDynasty] = useState<string>('all')
  const inputRef = useRef<HTMLInputElement | null>(null)

  const index = useMemo(buildCodexIndex, [])
  const dynastyName = useMemo(() => {
    const map = new Map<string, string>()
    for (const d of dataset.dynasties) map.set(d.id, d.name)
    return map
  }, [])
  /* 主页朝代顺序 → 默认排序用（见 buildOrder） */
  const order = useMemo(() => {
    const rank = new Map<string, number>()
    dataset.dynasties.forEach((d, i) => rank.set(d.id, i))
    return buildOrder(rank)
  }, [])

  /** 库里真正出现过的朝代（按主页朝代顺序），避免筛选项里冒出空朝代 */
  const dynastyOptions = useMemo(() => {
    const seen = new Set<string>()
    for (const entry of codexEntries) if (entry.dynastyId) seen.add(entry.dynastyId)
    return dataset.dynasties.filter((d) => seen.has(d.id)).map((d) => ({ id: d.id, name: d.name }))
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const scored: { item: IndexedEntry; score: number }[] = []
    for (const item of index) {
      if (kind !== 'all' && item.entry.kind !== kind) continue
      if (dynasty !== 'all' && item.entry.dynastyId !== dynasty) continue
      if (!q) {
        scored.push({ item, score: 0 })
        continue
      }
      const score = scoreEntry(item, q)
      if (score) scored.push({ item, score })
    }
    if (q) scored.sort((a, b) => b.score - a.score || (order.get(a.item.entry.id) ?? 0) - (order.get(b.item.entry.id) ?? 0))
    else scored.sort((a, b) => (order.get(a.item.entry.id) ?? 0) - (order.get(b.item.entry.id) ?? 0))
    return scored
  }, [index, kind, dynasty, query, order])

  /** 条目 0 命中时给的白话兜底建议（不并入命中计数） */
  const bridgeHits = useMemo(() => (query.trim() ? suggestByBridge(query) : []), [query])

  /**
   * 事件注解命中：与条目检索联动同一套筛选——
   * 类型筛选选了具体类型时整段隐藏（用户要的是那一类条目），朝代筛选继续生效。
   */
  const noteHits = useMemo(
    () => (kind === 'all' ? searchEventNotes(query, { dynastyId: dynasty }) : { rows: [], total: 0 }),
    [query, kind, dynasty],
  )

  /* 进页面就把光标放进检索框：这是一个「为检索而生」的页面，不自动聚焦等于多按一次 Tab */
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  /* ESC：先清搜索，再退主页；抽屉开着时不抢（抽屉自己有 listeners） */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (useCodexStore.getState().navigationStack.length) return
      const target = event.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        setQuery('')
        setSearchParams({}, { replace: true })
        inputRef.current?.blur()
        event.preventDefault()
        return
      }
      navigate('/')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])

  const total = codexEntries.length
  const shown = results.length
  const kindCounts = codexCounts as Record<string, number>

  return (
    <div className="codex-index">
      <header className="codex-index-head">
        <div>
          {/* 鼠标用户在这页没有别的出口：顶栏只有「档案总目」自己与 ESC 提示。
              所以给一个明确的「回朝代主页」，别让人只能按浏览器后退。 */}
          <Link className="codex-index-back" to="/">
            ← 朝代主页
          </Link>
          <Link className="codex-index-back codex-index-topics" to="/topics">
            主题速览
          </Link>
          <h2 className="codex-index-title">档案总目</h2>
          <p className="codex-index-sub">
            全库 {total} 条 · 帝王 {kindCounts.emperor ?? 0} / 君主 {kindCounts.ruler ?? 0} / 政权{' '}
            {kindCounts.regime ?? 0} / 诸侯 {kindCounts.lord ?? 0} / 人物 {kindCounts.character ?? 0} / 战役{' '}
            {kindCounts.battle ?? 0} / 事件 {kindCounts.event ?? 0} / 典制 {kindCounts.extra ?? 0}
            <span className="codex-index-sub-note"> · 事件注解 {EVENT_SEARCH_TOTAL} 条可检索</span>
          </p>
        </div>
        <div className="codex-index-search">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              const value = event.target.value
              setQuery(value)
              /* 关键词写回 URL：刷新不丢、主页回车跳转过来也能直接出结果 */
              setSearchParams(value ? { q: value } : {}, { replace: true })
            }}
            placeholder="搜人名、事件、原文关键词…（如 井陉 / 商鞅 / 朕为始皇帝）"
            aria-label="检索百科库"
            spellCheck={false}
          />
          {query ? (
            <button
              type="button"
              className="codex-index-clear"
              onClick={() => {
                setQuery('')
                setSearchParams({}, { replace: true })
              }}
            >
              清空
            </button>
          ) : null}
        </div>
      </header>

      <div className="codex-index-filters">
        <div className="codex-index-group" role="group" aria-label="按类型筛选">
          <button
            type="button"
            className={`codex-filter${kind === 'all' ? ' is-active' : ''}`}
            onClick={() => setKind('all')}
          >
            全部
          </button>
          {KIND_ORDER.map((k) => (
            <button
              key={k}
              type="button"
              className={`codex-filter${kind === k ? ' is-active' : ''}`}
              onClick={() => setKind(k)}
              title={KIND_HINT[k]}
            >
              {KIND_LABEL[k]}
              <em>{kindCounts[k] ?? 0}</em>
            </button>
          ))}
        </div>
        <div className="codex-index-group" role="group" aria-label="按朝代筛选">
          <button
            type="button"
            className={`codex-filter${dynasty === 'all' ? ' is-active' : ''}`}
            onClick={() => setDynasty('all')}
          >
            全部朝代
          </button>
          {dynastyOptions.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`codex-filter${dynasty === d.id ? ' is-active' : ''}`}
              onClick={() => setDynasty(d.id)}
            >
              {d.name}
            </button>
          ))}
        </div>
      </div>

      <p className="codex-index-count" aria-live="polite">
        {query ? `「${query}」命中 ${shown} 条` : `共 ${shown} 条`}
        {query && noteHits.total ? ` · 事件注解 ${noteHits.total} 条` : ''}
        {!shown && !noteHits.total ? ' · 换个关键词试试，或清空筛选' : ''}
      </p>

      <ul className="codex-index-list">
        {results.map(({ item }) => {
          const { entry } = item
          const q = query.trim().toLowerCase()
          const hitBody = q && !item.head.includes(q) ? snippet(stripMarkers(entry.body), q) : ''
          return (
            <li key={entry.id}>
              <button type="button" className="codex-row" onClick={() => openEntry(entry.id)}>
                <span className={`codex-row-kind is-${entry.kind}`}>{KIND_LABEL[entry.kind]}</span>
                <span className="codex-row-main">
                  <span className="codex-row-name">{highlight(entry.name, q)}</span>
                  {entry.subtitle ? <span className="codex-row-sub">{entry.subtitle}</span> : null}
                  {hitBody ? <span className="codex-row-hit">…{highlight(hitBody, q)}</span> : null}
                </span>
                <span className="codex-row-meta">
                  {entry.dynastyId ? <em>{dynastyName.get(entry.dynastyId) ?? ''}</em> : null}
                  {entry.years ? <span>{entry.years}</span> : null}
                  {entry.quotes.length ? <span className="codex-row-quote">原文</span> : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {query.trim() && results.length === 0 && bridgeHits.length ? (
        <section className="codex-index-bridge" aria-label="白话兜底建议">
          <p className="codex-index-notes-head">
            <span className="codex-index-notes-title">没搜到？按这些说法试试</span>
            <em>{bridgeHits.length} 条建议 · 不在命中数内</em>
          </p>
          <ul className="codex-index-list">
            {bridgeHits.map(({ term, entry }) => (
              <li key={entry.id}>
                <button type="button" className="codex-row" onClick={() => openEntry(entry.id)}>
                  <span className={`codex-row-kind is-${entry.kind}`}>{KIND_LABEL[entry.kind]}</span>
                  <span className="codex-row-main">
                    <span className="codex-row-name">{entry.name}</span>
                    <span className="codex-row-hit">
                      「{term}」相关{entry.subtitle ? ` · ${entry.subtitle}` : ''}
                    </span>
                  </span>
                  <span className="codex-row-meta" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 事件注解不是条目，单独一段：计数不并进「共 N 条」，行类名也与条目行分开 */}
      {noteHits.total ? (
        <section className="codex-index-notes" aria-label="事件注解命中">
          <p className="codex-index-notes-head">
            <span className="codex-index-notes-title">事件注解</span>
            <em>{noteHits.total} 条命中</em>
            <span className="codex-index-notes-hint">
              {noteHits.total > noteHits.rows.length ? `显示前 ${noteHits.rows.length} 条 · ` : ''}
              点开跳到所属档案并高亮那一行
            </span>
          </p>
          <ul className="codex-notes-list">
            {noteHits.rows.map((row) => {
              const q = query.trim().toLowerCase()
              return (
                <li key={row.eventId} className="codex-note-item">
                  <button
                    type="button"
                    className="codex-note-row"
                    data-event-id={row.eventId}
                    onClick={() => {
                      /* 先登记聚焦，再开档案：ArchiveBody 挂载时取走；抽屉已开着则靠广播事件 */
                      requestEventFocus(row.eventId)
                      openEntry(row.ownerId)
                    }}
                  >
                    <span className="codex-row-kind is-eventnote" title="君主档案里的「在位要事」注解">
                      注解
                    </span>
                    <span className="codex-row-main">
                      <span className="codex-row-name">{highlight(row.name, q)}</span>
                      <span className="codex-row-sub">
                        {formatYear(row.year)} · {row.ownerName}
                      </span>
                      <span className="codex-row-hit">…{highlight(snippet(row.note, q), q)}</span>
                    </span>
                    <span className="codex-row-meta">
                      <em>{row.ownerCell}</em>
                    </span>
                  </button>
                  {/* 同名条目互链：注解是档案里的一行，条目才是可读的那一篇 */}
                  {row.linkedEntryId ? (
                    <button
                      type="button"
                      className="codex-note-link"
                      title="打开同名百科条目"
                      onClick={() => openEntry(row.linkedEntryId as string)}
                    >
                      条目 · {row.linkedEntryName}
                    </button>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
