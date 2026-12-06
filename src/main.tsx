import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
/* 帝王卡是南北朝 / 五代 / 宋辽金并立共用的组件，这里的基础样式必须全局在场：
   批次 42 把 DynastyDetail 改 lazy 后，只靠它的局部 import 会让其它时间轴丢 .emp-media（画像）。 */
import './features/emperor-timeline/emperor-timeline.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/*
      阶段一是纯 CSS 驱动的挤压动画（零 React 重渲染），因此这里不挂 MotionConfig。
      阶段二引入滚轮翻页的 AnimatePresence 时再回来，届时 framer-motion 才真正参与。
    */}
    <App />
  </StrictMode>,
)
