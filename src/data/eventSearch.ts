/**
 * data/eventSearch.ts —— 事件注解的可检索索引（/codex 用）
 * ===========================================================================
 * 问题：765 条事件注解原先只能顺着「帝王档案 → 在位要事」一层层翻。
 * 想查「兴教门之变是哪一年、谁在位」得先知道它属于后唐庄宗——不知道就查不到。
 *
 * 做法：把「事件 → 所属君主」摊平成一张检索表，只收录**有注解**的事件：
 *   · 注解是人工查证过的史实正文（check-content-claims / 765 条全覆盖），有内容可搜；
 *   · 没注解的事件退化成「名字 + 年份」，正文为零，收进来只会稀释命中。
 *
 * 口径：一条新史实都不造。name / year / note 全部来自既有数据源
 * （emperors.*.json、nanbei.json、ten_states.json、song_parallel.json、lords.zhou.json + event-notes.json）。
 *
 * 为什么单独一张表、不塞进 CodexIndex 的 entries 索引：
 *   · entries 索引的条目数 = 全库条数（508），是「档案库」的账；
 *     事件注解是**条目内部的时间线行**，不是条目，混进去会让「共 N 条」失去意义；
 *   · 检索命中后两者的行为也不同：条目只开抽屉，注解要**开所属档案 + 高亮那一行**。
 */
import { codexById } from './codex'
import { entryForEventName } from './archive'
import { listEmperorArchives, listLordArchives } from './emperorData'
import eventNotesJson from './event-notes.json'

const NOTES = eventNotesJson as Record<string, string>

export interface EventSearchRow {
  /** 事件 id（= event-notes.json 的键，也是 ArchiveBody 里那一行的 data-event-id） */
  eventId: string
  name: string
  year: number
  /** 人工查证过的史实注解（可能为空串——理论上不会，这里只收录有注解的） */
  note: string
  /** 点开哪个档案（codex 条目 id，与君主记录 id 一致） */
  ownerId: string
  /** 所属君主显示名（取 codex 条目名，与检索页其它行同一口径） */
  ownerName: string
  ownerKind: 'emperor' | 'lord'
  /** 所属朝代 / 国名，列表右侧那一个小字 */
  ownerCell: string
  /** 用于与 /codex 的朝代筛选联动（南北朝 / 五代 / 宋 等） */
  dynastyId: string
  /**
   * 事件名恰好命中百科条目时，给出互链目标（「赤壁之战」注解 ↔ 事件条目 ev_chibi）。
   * 用 archive.ts 的 entryForEventName：先精确、再「事件名以条目名开头」，取最长。
   */
  linkedEntryId: string | null
  linkedEntryName: string | null
}

function buildRows(): EventSearchRow[] {
  const rows: EventSearchRow[] = []

  for (const ref of listEmperorArchives()) {
    const owner = codexById.get(ref.emperor.id)
    if (!owner) continue
    for (const event of ref.emperor.events) {
      const note = NOTES[event.id]
      if (!note) continue
      const linked = entryForEventName(event.name)
      rows.push({
        eventId: event.id,
        name: event.name,
        year: event.year,
        note,
        ownerId: owner.id,
        ownerName: owner.name,
        ownerKind: 'emperor',
        ownerCell: ref.dynastyName,
        dynastyId: ref.dynastyId,
        linkedEntryId: linked?.id ?? null,
        linkedEntryName: linked?.name ?? null,
      })
    }
  }

  for (const ref of listLordArchives()) {
    const owner = codexById.get(ref.lord.id)
    if (!owner) continue
    for (const event of ref.lord.events) {
      const note = NOTES[event.id]
      if (!note) continue
      const linked = entryForEventName(event.name)
      rows.push({
        eventId: event.id,
        name: event.name,
        year: event.year,
        note,
        ownerId: owner.id,
        ownerName: owner.name,
        ownerKind: 'lord',
        ownerCell: ref.lord.state,
        dynastyId: ref.dynastyId,
        linkedEntryId: linked?.id ?? null,
        linkedEntryName: linked?.name ?? null,
      })
    }
  }

  /* 同年多条时按名字排，保证结果稳定（否则 Map 顺序一动，验收数字就飘） */
  rows.sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, 'zh'))
  return rows
}

export const EVENT_SEARCH_ROWS: EventSearchRow[] = buildRows()

/** 注解总数（页面头部展示用；与 event-notes.json 的有效条数一致） */
export const EVENT_SEARCH_TOTAL = EVENT_SEARCH_ROWS.length

/**
 * 事件名 → 注解行（抽屉侧反查用：打开「赤壁之战」条目时，列出谁的档案里有同名注解）。
 * 只认**精确同名**：条目「崖山海战」对得上事件「崖山海战」；
 * 不做前缀匹配——「安史」若前缀匹配上「安史之乱」，列出来的就不是同一件事了。
 */
const ROWS_BY_NAME = new Map<string, EventSearchRow[]>()
for (const row of EVENT_SEARCH_ROWS) {
  const list = ROWS_BY_NAME.get(row.name) ?? []
  list.push(row)
  ROWS_BY_NAME.set(row.name, list)
}

export function annotationRowsForName(name: string): EventSearchRow[] {
  return ROWS_BY_NAME.get(name.trim()) ?? []
}

export interface EventSearchResult {
  rows: EventSearchRow[]
  /** 命中总数（可能大于 rows.length，列表只显示前 limit 条） */
  total: number
}

/**
 * 检索：事件名 > 君主名 > 注解正文。
 * 名字优先与条目检索同一口径（名字命中排在正文命中之前），保证「搜什么先看到什么」。
 * dynastyId 与 /codex 的朝代筛选联动，'all' 表示不限。
 */
export function searchEventNotes(
  rawQuery: string,
  { limit = 24, dynastyId = 'all' }: { limit?: number; dynastyId?: string } = {},
): EventSearchResult {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return { rows: [], total: 0 }

  const hits: { row: EventSearchRow; score: number }[] = []
  for (const row of EVENT_SEARCH_ROWS) {
    if (dynastyId !== 'all' && row.dynastyId !== dynastyId) continue
    let score = 0
    if (row.name.toLowerCase().includes(q)) score = 3
    else if (row.ownerName.toLowerCase().includes(q)) score = 2
    else if (row.note.toLowerCase().includes(q)) score = 1
    if (score) hits.push({ row, score })
  }
  hits.sort((a, b) => b.score - a.score || a.row.year - b.row.year)
  return { rows: hits.slice(0, limit).map((hit) => hit.row), total: hits.length }
}
