/**
 * features/codex/eventFocus.ts —— 「从检索跳到某条事件」的一次性交接
 * ===========================================================================
 * /codex 搜到一条事件注解后，要：① 打开所属君主档案；② 把时间线里那一行高亮、展开、滚到眼前。
 * ① 走 useCodexStore.open()；② 的接收方是抽屉里的 ArchiveBody，它和检索页没有父子关系，
 * 也没有理由为此往全局 store 里再加一个字段（导航栈只该记「看哪份档案」）。
 *
 * 两条通道，各管一半：
 *   · 模块级一次性变量 —— 抽屉**要新挂载**时用（ArchiveBody 初始化时取走）；
 *   · window 事件       —— 抽屉**已经开着**时用。同一位君主连着点两条事件，
 *     store.open 会因「已在该档案」早退、不重挂 ArchiveBody，只有事件能送进新聚焦点。
 */
let pending: string | null = null

/** 广播给已经挂载的 ArchiveBody（detail 是事件 id） */
export const EVENT_FOCUS_EVENT = 'codex:focus-event'

/** 检索页 / 抽屉互链调用：登记「下一次打开或当前档案要聚焦这条事件」 */
export function requestEventFocus(eventId: string): void {
  pending = eventId
  window.dispatchEvent(new CustomEvent(EVENT_FOCUS_EVENT, { detail: eventId }))
}

/** 档案正文调用：取走并清空（没有就返回 null，不会重复高亮） */
export function takeEventFocus(): string | null {
  const id = pending
  pending = null
  return id
}
