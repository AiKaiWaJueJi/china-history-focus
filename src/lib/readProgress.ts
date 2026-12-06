/**
 * lib/readProgress.ts —— 「读到哪了」的本地记录（批次 36）
 * ===========================================================================
 * 与用户对齐的口径：**打开过某位帝王的档案就算读过**（不是卡片进视口就算），
 * 记录只存本地 localStorage，不上云、不要账号。
 *
 * 为什么记 id 而不是记「第几页」：
 *   · 页码会随数据增删、PAGE_SIZE 改动而漂移，id 不会；
 *   · 读过哪些人本身就是一份可展示的清单（朝代页「已读 X / N」），比页码更有意义。
 *
 * 实现用 useSyncExternalStore：订阅一张不可变快照，写操作替换对象再广播，
 * 保证 12 个主页面板 + 朝代页头部同时更新，且不引入新的状态库。
 */
import { useSyncExternalStore } from 'react'
import { getEmperorArchive, listEmperorArchives } from '../data/emperorData'

const STORAGE_KEY = 'china-history-focus:read:v1'

type ReadMap = Record<string, number>

function load(): ReadMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const out: ReadMap = {}
    for (const [id, at] of Object.entries(parsed)) {
      if (typeof id === 'string' && typeof at === 'number') out[id] = at
    }
    return out
  } catch {
    /* 隐私模式 / 存储被禁用：静默降级成「本次会话有效」，不阻塞阅读 */
    return {}
  }
}

let snapshot: ReadMap = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch {
    /* 同上：存不下就算了，界面仍按内存里的记录显示 */
  }
}

function emit() {
  for (const listener of listeners) listener()
}

/** 进度最多留 200 条，超出按时间丢最旧的（防止 localStorage 无限长） */
const MAX_READ = 200

/** 打开任意百科条目时调用：战役 / 事件 / 人物 / 典制也进「最近读过」 */
export function markCodexRead(id: string): void {
  if (!id || snapshot[id]) return
  const next: ReadMap = { ...snapshot, [id]: Date.now() }
  const keys = Object.keys(next)
  if (keys.length > MAX_READ) {
    keys
      .sort((x, y) => next[x] - next[y])
      .slice(0, keys.length - MAX_READ)
      .forEach((k) => delete next[k])
  }
  snapshot = next
  persist()
  emit()
}

/** 朝代页「已读 X / N」只统计帝王/君主档案：别的条目不算进这个分母 */
export function markEmperorRead(id: string): void {
  if (!getEmperorArchive(id)) return
  markCodexRead(id)
}

export function isEmperorRead(id: string): boolean {
  return Boolean(snapshot[id])
}

/** 某朝已读 / 总数（帝王 + 十国君主 + 南北朝；并立行的辽夏金记在 song 名下，与档案一致） */
export function dynastyReadStats(dynastyId: string): { read: number; total: number } {
  let read = 0
  let total = 0
  for (const ref of listEmperorArchives()) {
    if (ref.dynastyId !== dynastyId) continue
    total += 1
    if (snapshot[ref.emperor.id]) read += 1
  }
  return { read, total }
}

export function clearReadProgress(): void {
  snapshot = {}
  persist()
  emit()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => snapshot

/** 组件订阅：Map 引用变化即重渲染 */
export function useReadProgress(): ReadMap {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
