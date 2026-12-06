/**
 * App —— 应用外壳与路由
 * ---------------------------------------------------------------------------
 * 阶段二引入了真正的路由：
 *   /                     朝代主页（视图1，代码未改动）
 *   /dynasty/:dynastyId   帝王时间轴（视图2，本阶段新增的独立页面）
 *
 * 阶段一的主页组件依然通过 store.openDynasty(id) 触发跳转，
 * 由 store 内部调用 navigateTo 完成导航（见 store/useAppStore.ts），
 * 因此 DynastyGallery / DynastyPanel 一行都没改。
 */
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { DynastyGallery } from './features/gallery/DynastyGallery'
import { GallerySearch } from './features/gallery/GallerySearch'
import { RouterBridge } from './router/RouterBridge'
import { ErrorBoundary } from './lib/ErrorBoundary'
import { useCodexStore } from './store/useCodexStore'

/*
 * 批次 42：路由级代码分割。
 * 主页（挤压布局 + 顶栏检索）与全局抽屉保持同步，首屏不再为「可能永远不点」的
 * 时间轴 / 沙盘 / 过渡页付下载成本；这几块在真进页面时再按需取。
 */
const DynastyDetail = lazy(() =>
  import('./features/emperor-timeline/DynastyDetail').then((m) => ({ default: m.DynastyDetail })),
)
const NanBeiTimeline = lazy(() =>
  import('./features/emperor-timeline/NanBeiTimeline').then((m) => ({ default: m.NanBeiTimeline })),
)
const WuDaiTimeline = lazy(() =>
  import('./features/emperor-timeline/WuDaiTimeline').then((m) => ({ default: m.WuDaiTimeline })),
)
const SongParallelTimeline = lazy(() =>
  import('./features/emperor-timeline/SongParallelTimeline').then((m) => ({ default: m.SongParallelTimeline })),
)
const EndgameStage = lazy(() =>
  import('./features/endgame/EndgameStage').then((m) => ({ default: m.EndgameStage })),
)
const JinChronicleStage = lazy(() =>
  import('./features/endgame/JinChronicleStage').then((m) => ({ default: m.JinChronicleStage })),
)
const FallStage = lazy(() => import('./features/fall/FallStage').then((m) => ({ default: m.FallStage })))
const CodexIndex = lazy(() => import('./features/codex/CodexIndex').then((m) => ({ default: m.CodexIndex })))
const TopicsPage = lazy(() => import('./features/topics/TopicsPage').then((m) => ({ default: m.TopicsPage })))
const CodexDrawer = lazy(() => import('./features/codex/CodexDrawer').then((m) => ({ default: m.CodexDrawer })))

/** 南北朝、五代十国都是多行并行时间轴，不复用单行帝王分页 */
function DynastyRoute() {
  const { dynastyId } = useParams<{ dynastyId: string }>()
  if (dynastyId === 'southern_northern') return <NanBeiTimeline />
  if (dynastyId === 'five_dynasties') return <WuDaiTimeline />
  return <DynastyDetail />
}

/** 晋末用「十六国势力变迁图」，不是灭国战沙盘，单独分流 */
function EndgameRoute() {
  const { dynastyId } = useParams<{ dynastyId: string }>()
  if (dynastyId === 'jin') return <JinChronicleStage />
  return <EndgameStage />
}

function Shell() {
  const location = useLocation()
  const atGallery = location.pathname === '/'
  const atCodex = location.pathname === '/codex'
  const atTopics = location.pathname === '/topics'
  /*
    顶栏的两行小字要跟着页面走：
    过渡页与沙盘的 ESC 只退到本朝时间轴（过渡页还会先弹确认），
    早先所有页都写「ESC 返回朝代主页」，是把用户往沟里带。
  */
  /* 主题页是独立的第二入口，不挂在任何朝代下，所以最先短路 */
  const phase = atTopics
    ? 'topic index'
    : atCodex
      ? 'codex index'
      : /\/parallel$/.test(location.pathname)
        ? 'parallel timeline'
        : /\/fall(\/|$)/.test(location.pathname)
          ? 'fall / transition'
          : /\/endgame$/.test(location.pathname)
            ? 'endgame / sandbox'
            : atGallery
              ? 'dynasty gallery / phase 1'
              : 'emperor timeline / phase 2'
  const hint = atTopics
    ? '按主题读 · 点条目开档案 · 顶栏「档案总目」可检索'
    : atCodex
      ? '输入即检索 · ESC 先清空再返回主页'
    : phase === 'parallel timeline'
      ? '滚轮 / ← → 翻页 · 点卡片看档案 · ESC 回宋时间轴'
    : atGallery
      ? '悬停看重点 · 点击进入朝代'
      : phase === 'fall / transition'
        ? 'ESC 返回帝王时间轴（先确认）'
        : phase === 'endgame / sandbox'
          ? 'ESC 返回帝王时间轴'
          : 'ESC 返回朝代主页'

  // 主页侧只保留 R 复位；详情页的 ESC 由 DynastyDetail 自己处理
  useEffect(() => {
    if (!atGallery) return
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
      if ((event.key === 'r' || event.key === 'R') && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [atGallery])

  return (
    <>
      <div className="app-shell">
      <header className="app-bar">
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <h1 className="app-title">中国历史 · 多维学习</h1>
          <span className="app-sub">{phase}</span>
        </div>
        <div className="app-right">
          {atGallery ? <GallerySearch /> : null}
          <span className="app-hint">
            <Link className="app-nav" to="/topics">
              主题
            </Link>
            <Link className="app-nav" to="/codex">
              档案总目
            </Link>
            {hint}
          </span>
        </div>
      </header>

      <main className="app-main">
        {/* 页面级兜底：某一页 render 抛错时，只牺牲这一页，顶栏与抽屉仍在；
            key 用路径，换页即自动重挂（不需要用户手动点重试） */}
        <ErrorBoundary key={location.pathname} scope="当前页面">
          <Suspense fallback={<div className="route-fallback" aria-live="polite">载入中…</div>}>
            <Routes>
              <Route path="/" element={<DynastyGallery />} />
              <Route path="/dynasty/:dynastyId" element={<DynastyRoute />} />
              <Route path="/dynasty/:dynastyId/parallel" element={<SongParallelTimeline />} />
              <Route path="/dynasty/:dynastyId/fall/:chapter?" element={<FallStage />} />
              <Route path="/dynasty/:dynastyId/endgame" element={<EndgameRoute />} />
              <Route path="/codex" element={<CodexIndex />} />
              <Route path="/topics" element={<TopicsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      </div>

      {/* 历史档案抽屉：浮在任意页面之上，压暗 .app-shell 但不遮黑 */}
      <ErrorBoundary
        scope="历史档案"
        resetLabel="关闭档案"
        floating
        onReset={() => useCodexStore.getState().close()}
      >
        <Suspense fallback={null}>
          <CodexDrawer />
        </Suspense>
      </ErrorBoundary>
    </>
  )
}

// GitHub Pages 部署在 /<repo>/ 子路径下，BrowserRouter 必须知道这个前缀，
// 否则 /china-history-focus/dynasty/tang 匹配不上 /dynasty/:dynastyId 这条路由。
// dev 时 BASE_URL 是 '/'，去掉尾斜杠后为空字符串，退回 undefined（即根路径）。
const BASENAME = import.meta.env.BASE_URL.replace(/\/+$/, '')

export default function App() {
  return (
    <BrowserRouter basename={BASENAME || undefined}>
      <RouterBridge />
      <Shell />
    </BrowserRouter>
  )
}
