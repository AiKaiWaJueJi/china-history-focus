/**
 * data/codexSearch.ts —— 百科库的检索索引（/codex 与主页搜索框共用）
 * ===========================================================================
 * 从 CodexIndex 里抽出来的原因：批次 34 在主页加了一个检索框，
 * 它要的正是同一套「去标记 + 高权重词 + 正文」文本索引。
 * 两份实现各写一遍，迟早会在别名、stripMarkers 这类细节上分叉——抽成一份。
 *
 * 口径：
 *   head  = 名字 / 别名 / 副标题 / 在位年 / 标签 —— 命中算高权重（2 分）
 *   body  = 正文（去掉 [[名|id]] 标记后的可见文本）+ 原文 + 译文 + 留白说明 —— 命中算低权重（1 分）
 * 不做的：拼音、模糊匹配、同义词。查询词要么字面出现，要么不命中。
 */
import { codexById, codexEntries } from './codex'
import type { CodexEntry } from '../core/codex'

export interface IndexedEntry {
  entry: CodexEntry
  /** 名字/别名/副标题/在位年 —— 命中这些算「高权重」 */
  head: string
  /** 正文 + 原文 + 译文 + 留白 —— 命中算「低权重」 */
  body: string
}

/**
 * 正文里的 [[显示名|id]] 标记在检索时要先去掉，否则搜「id」会命中每一条。
 * 注意标记的**第一段才是显示名、第二段是 id**：
 * 写成 `[[王翦|f_wangjian]]` 时留在正文里的是「王翦」；
 * 光秃的 `[[f_wangjian]]` 才是 id，替换成条目名（取不到就丢掉）。
 */
export const stripMarkers = (text: string) =>
  text.replace(/\[\[([^\]|]+?)(?:\|([^\]]*))?\]\]/g, (_m: string, a: string, b?: string) =>
    b ? a : (codexById.get(a)?.name ?? ''),
  )

export function buildCodexIndex(): IndexedEntry[] {
  return codexEntries.map((entry) => ({
    entry,
    head: [entry.name, ...(entry.alias ?? []), entry.subtitle ?? '', entry.years ?? '', ...(entry.tags ?? [])]
      .join(' ')
      .toLowerCase(),
    body: [
      stripMarkers(entry.body),
      ...entry.quotes.flatMap((q) => [q.text, q.translation, q.work]),
      entry.noQuote ?? '',
    ]
      .join(' ')
      .toLowerCase(),
  }))
}

export interface ScoredEntry {
  item: IndexedEntry
  score: number
}

/**
 * 单条打分（0 = 不命中）：
 *   3 = 事件名精确命中（如搜「王安石变法」正好是那条事件的名字）
 *   2 = 名字/别名/副标题/在位年/标签命中
 *   1 = 正文（条目正文、原文、译文、留白）命中
 * 空查询返回 0，由调用方决定是「全出」还是「不出」。
 */
export function scoreEntry(item: IndexedEntry, query: string): number {
  const q = query.trim().toLowerCase()
  if (!q) return 0
  if (item.entry.kind === 'event' && item.entry.name.toLowerCase() === q) return 3
  if (item.head.includes(q)) return 2
  if (item.body.includes(q)) return 1
  return 0
}

/**
 * 纯打分，不排序（排序键依赖各页自己的「通史顺序」，由调用方决定）。
 * 空查询返回空数组——「没输入」不等于「命中全部」，这一点两处调用方都依赖。
 */
export function scoreEntries(index: IndexedEntry[], query: string): ScoredEntry[] {
  const q = query.trim()
  if (!q) return []
  const out: ScoredEntry[] = []
  for (const item of index) {
    const score = scoreEntry(item, q)
    if (score) out.push({ item, score })
  }
  return out
}
