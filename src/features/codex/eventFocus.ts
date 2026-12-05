/**
 * features/codex/eventFocus.ts —— 「从检索跳到某条事件」的一次性交接
 * ===========================================================================
 * /codex 搜到一条事件注解后，要：① 打开所属君主档案；② 把时间线里那一行高亮、展开、滚到眼前。
 * ① 走 useCodexStore.open()；② 的接收方是抽屉里的 ArchiveBody，它和检索页没有父子关系，
 * 也没有理由为此往全局 store 里再加一个字段（导航栈只该记「看哪份档案」）。
 *
 * 所以用一个模块级的一次性变量：发的人写、收的人读一次即清空。
 * 代价：同一位君主连着搜两条事件时，第二次点会命中 store 的「已在该档案」早退，
 * ArchiveBody 不重挂 → 高亮不会刷新。这是可接受的降级（档案已经开着，行还在原地）。
 */
let pending: string | null = null

/** 检索页调用：登记「下一个打开的档案要聚焦这条事件」 */
export function requestEventFocus(eventId: string): void {
  pending = eventId
}

/** 档案正文调用：取走并清空（没有就返回 null，不会重复高亮） */
export function takeEventFocus(): string | null {
  const id = pending
  pending = null
  return id
}
