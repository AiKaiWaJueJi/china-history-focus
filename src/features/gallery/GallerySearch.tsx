/**
 * GallerySearch —— 主页顶栏的检索入口（批次 34）
 * ===========================================================================
 * 为什么加：走查发现主页与朝代页的 input 数量是 0，想查「刘邦」「米价」只能先发现右上角
 * 那个「档案总目」。第一次来的人多半以为这站只能一张张卡片点。
 *
 * 行为（与用户对齐过）：
 *   · 输入即出下拉：条目与事件注解混排，各最多 5 条；
 *   · 回车 / 点「在档案总目中查看」→ 跳 /codex?q=词，由档案总目接管完整结果；
 *   · 点条目 → 直接开抽屉（抽屉是全局的，不必离开主页）；
 *   · 点注解 → 开所属君主档案并高亮那一行（与 /codex 同一套交接）；
 *   · ESC 清空，不看抽屉的 ESC（抽屉自己会先关）。
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { formatYear } from '../../data/emperorData'
import { buildCodexIndex, scoreEntries } from '../../data/codexSearch'
import { codexById } from '../../data/codex'
import { useReadProgress } from '../../lib/readProgress'
import { searchEventNotes } from '../../data/eventSearch'
import { useCodexStack, useCodexStore } from '../../store/useCodexStore'
import { requestEventFocus } from '../codex/eventFocus'
import './gallery-search.css'

export function GallerySearch() {
  const navigate = useNavigate()
  const openEntry = useCodexStore((s) => s.open)
  const drawerOpen = useCodexStack().length > 0
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const boxRef = useRef<HTMLInputElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  /** 522 条索引只建一次；主页是首屏，这点开销在空闲时段完成 */
  const index = useMemo(buildCodexIndex, [])
  const trimmed = query.trim()
  /** 最近读过：进度只记帝王/君主档案，按时间倒序取前 4 条，取不到条目就跳过 */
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

  const hasHits = entryHits.length > 0 || noteHits.total > 0
  const openDropdown = focused && (trimmed ? hasHits : recent.length > 0)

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

  return (
    <div className="gallery-search" ref={wrapRef}>
      <input
        ref={boxRef}
        type="search"
        value={query}
        placeholder="搜人 / 事 / 原文关键词"
        aria-label="在百科库中检索"
        spellCheck={false}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            gotoCodex()
          }
        }}
      />

      {openDropdown ? (
        <div className="gallery-search-drop" role="listbox" aria-label="检索结果">
          {!trimmed ? (
            <>
              <p className="gs-head">最近读过 · {recent.length} 条</p>
              {recent.map(({ id, entry }) => (
                <button
                  key={id}
                  type="button"
                  className="gs-row"
                  onClick={() => {
                    setFocused(false)
                    openEntry(id)
                  }}
                >
                  <span className="gs-name">{entry.name}</span>
                  <span className="gs-meta">{entry.subtitle ?? ''}</span>
                </button>
              ))}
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
          ) : null}

          {trimmed && entryHits.length ? (
            <>
              <p className="gs-head">条目 · {entryHits.length} 条</p>
              {entryHits.map(({ item }) => (
                <button
                  key={item.entry.id}
                  type="button"
                  className="gs-row"
                  onClick={() => {
                    setFocused(false)
                    openEntry(item.entry.id)
                  }}
                >
                  <span className="gs-name">{item.entry.name}</span>
                  <span className="gs-meta">{item.entry.subtitle ?? ''}</span>
                </button>
              ))}
            </>
          ) : null}

          {trimmed && noteHits.total ? (
            <>
              <p className="gs-head">事件注解 · {noteHits.total} 条</p>
              {noteHits.rows.map((row) => (
                <button
                  key={row.eventId}
                  type="button"
                  className="gs-row"
                  onClick={() => {
                    setFocused(false)
                    requestEventFocus(row.eventId)
                    openEntry(row.ownerId)
                  }}
                >
                  <span className="gs-name">{row.name}</span>
                  <span className="gs-meta">
                    {formatYear(row.year)} · {row.ownerName}
                  </span>
                </button>
              ))}
            </>
          ) : null}

          {trimmed ? (
            <button type="button" className="gs-all" onClick={gotoCodex}>
              在档案总目中查看全部结果 ↵
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
