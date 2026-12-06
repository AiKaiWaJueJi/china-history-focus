/**
 * GallerySearch —— 主页顶栏的检索入口（批次 34；批次 40 加最近读过；批次 41 加白话桥与键盘导航）
 * ===========================================================================
 * 为什么加：走查发现主页与朝代页的 input 数量是 0，想查「刘邦」「米价」只能先发现右上角
 * 那个「档案总目」。第一次来的人多半以为这站只能一张张卡片点。
 *
 * 行为（与用户对齐过）：
 *   · 输入即出下拉：条目与事件注解混排，各最多 5 条；
 *   · 条目 0 命中时给「白话桥」建议（搜「米价」→ 贞观 / 开元），桥表是人工索引，不并入命中数；
 *   · ↑↓ 选择、Enter 打开选中项（没选中则带词跳 /codex），Esc 先关抽屉再清空；
 *   · 空输入聚焦显示「最近读过」（localStorage 进度，最多 4 条）；
 *   · 点条目 → 直接开抽屉（抽屉是全局的，不必离开主页）；
 *   · 点注解 → 开所属君主档案并高亮那一行（与 /codex 同一套交接）。
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatYear } from '../../data/emperorData'
import { buildCodexIndex, scoreEntries } from '../../data/codexSearch'
import { codexById } from '../../data/codex'
import { suggestByBridge } from '../../data/searchBridges'
import { searchEventNotes } from '../../data/eventSearch'
import { useReadProgress } from '../../lib/readProgress'
import { useCodexStack, useCodexStore } from '../../store/useCodexStore'
import { requestEventFocus } from '../codex/eventFocus'
import './gallery-search.css'

/** 下拉里一行：条目 / 事件注解 / 白话建议 / 最近读过，统一成同一种可执行行 */
interface Row {
  key: string
  name: string
  meta: string
  run: () => void
}

export function GallerySearch() {
  const navigate = useNavigate()
  const openEntry = useCodexStore((s) => s.open)
  const drawerOpen = useCodexStack().length > 0
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  /** 键盘选中的行号（-1 = 没选，Enter 走 /codex） */
  const [active, setActive] = useState(-1)
  const boxRef = useRef<HTMLInputElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  /** 522 条索引只建一次；主页是首屏，这点开销在空闲时段完成 */
  const index = useMemo(buildCodexIndex, [])
  const trimmed = query.trim()

  /** 最近读过：按时间倒序取前 4 条，取不到条目就跳过 */
  const readMap = useReadProgress()
  const recent = useMemo(
    () =>
      Object.entries(readMap)
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => ({ id, entry: codexById.get(id) }))
        .flatMap((x) => (x.entry ? [{ id: x.id, entry: x.entry }] : []))
        .slice(0, 4),
    [readMap],
  )

  const entryHits = useMemo(
    () =>
      scoreEntries(index, trimmed)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5),
    [index, trimmed],
  )
  const noteHits = useMemo(() => searchEventNotes(trimmed, { limit: 5 }), [trimmed])
  const suggestions = useMemo(() => (trimmed ? suggestByBridge(trimmed) : []), [trimmed])

  /** 条目一条没中才出白话建议；有正常命中就不打扰 */
  const showSuggest = Boolean(trimmed) && entryHits.length === 0 && suggestions.length > 0
  const hasHits = entryHits.length > 0 || noteHits.total > 0
  const openDropdown = focused && (trimmed ? hasHits || showSuggest : recent.length > 0)

  const recentRows: Row[] = recent.map(({ id, entry }) => ({
    key: id,
    name: entry.name,
    meta: entry.subtitle ?? '',
    run: () => openEntry(id),
  }))
  const entryRows: Row[] = entryHits.map(({ item }) => ({
    key: item.entry.id,
    name: item.entry.name,
    meta: item.entry.subtitle ?? '',
    run: () => openEntry(item.entry.id),
  }))
  const suggestRows: Row[] = suggestions.map(({ term, entry }) => ({
    key: `b_${entry.id}`,
    name: entry.name,
    meta: `「${term}」相关${entry.subtitle ? ` · ${entry.subtitle}` : ''}`,
    run: () => openEntry(entry.id),
  }))
  const noteRows: Row[] = noteHits.rows.map((row) => ({
    key: `n_${row.eventId}`,
    name: row.name,
    meta: `${formatYear(row.year)} · ${row.ownerName}`,
    run: () => {
      requestEventFocus(row.eventId)
      openEntry(row.ownerId)
    },
  }))

  const rows: Row[] = trimmed ? [...entryRows, ...(showSuggest ? suggestRows : []), ...noteRows] : recentRows
  const suggestBase = entryRows.length
  const noteBase = entryRows.length + (showSuggest ? suggestRows.length : 0)

  /* 查询词一变就把键盘选择归零，避免"选中的是上一次的结果" */
  useEffect(() => {
    setActive(-1)
  }, [trimmed])

  /* 点外面收起下拉（输入框保持内容，方便继续改） */
  useEffect(() => {
    if (!openDropdown) return
    const onDown = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setFocused(false)
    }
    window.addEventListener('mousedown', onDown)
    return () => window.removeEventListener('mousedown', onDown)
  }, [openDropdown])

  /* ESC：抽屉开着时让抽屉先关；否则清空检索 */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (drawerOpen) return
      if (!query) {
        setFocused(false)
        boxRef.current?.blur()
        return
      }
      setQuery('')
      setFocused(false)
      boxRef.current?.blur()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [query, drawerOpen])

  const gotoCodex = () => {
    const q = boxRef.current?.value.trim() ?? trimmed
    if (!q) return
    setFocused(false)
    navigate(`/codex?q=${encodeURIComponent(q)}`)
  }

  const runRow = (row: Row) => {
    setFocused(false)
    row.run()
  }

  const renderRow = (row: Row, index: number) => (
    <button
      key={row.key}
      type="button"
      role="option"
      aria-selected={index === active}
      className={`gs-row${index === active ? ' is-active' : ''}`}
      onMouseEnter={() => setActive(index)}
      onClick={() => runRow(row)}
    >
      <span className="gs-name">{row.name}</span>
      <span className="gs-meta">{row.meta}</span>
    </button>
  )

  return (
    <div className="gallery-search" ref={wrapRef}>
      <input
        ref={boxRef}
        type="search"
        value={query}
        placeholder="搜人 / 事 / 原文关键词"
        aria-label="在百科库中检索"
        spellCheck={false}
        aria-expanded={openDropdown}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            if (!openDropdown || rows.length === 0) return
            event.preventDefault()
            setActive((i) => {
              if (event.key === 'ArrowDown') return (i + 1) % rows.length
              return i <= 0 ? rows.length - 1 : i - 1
            })
          } else if (event.key === 'Enter') {
            event.preventDefault()
            if (openDropdown && active >= 0 && active < rows.length) {
              runRow(rows[active])
              return
            }
            gotoCodex()
          }
        }}
      />

      {openDropdown ? (
        <div className="gallery-search-drop" role="listbox" aria-label="检索结果">
          {!trimmed ? (
            <>
              <p className="gs-head">最近读过 · {recentRows.length} 条</p>
              {recentRows.map(renderRow)}
              <button
                type="button"
                className="gs-all"
                onClick={() => {
                  setFocused(false)
                  navigate('/codex')
                }}
              >
                去档案总目检索全部条目 →
              </button>
            </>
          ) : (
            <>
              {entryRows.length ? (
                <>
                  <p className="gs-head">条目 · {entryRows.length} 条</p>
                  {entryRows.map(renderRow)}
                </>
              ) : null}

              {showSuggest ? (
                <>
                  <p className="gs-head">没搜到条目，按这些说法试试</p>
                  {suggestRows.map((row, i) => renderRow(row, suggestBase + i))}
                </>
              ) : null}

              {noteHits.total ? (
                <>
                  <p className="gs-head">事件注解 · {noteHits.total} 条</p>
                  {noteRows.map((row, i) => renderRow(row, noteBase + i))}
                </>
              ) : null}

              <button type="button" className="gs-all" onClick={gotoCodex}>
                在档案总目中查看全部结果 ↵
              </button>
            </>
          )}

          {rows.length ? <p className="gs-keyhint">↑↓ 选择 · Enter 打开</p> : null}
        </div>
      ) : null}
    </div>
  )
}
