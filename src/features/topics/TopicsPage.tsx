/**
 * TopicsPage —— 主题速览（批次 37）
 * ===========================================================================
 * 按「问题」而不是「朝代」组织：制度 / 民生 / 战争 / 人物 / 变革。
 * 每条入口都来自既有百科条目（id 经 topics.ts 人工挂题），点开即开抽屉，
 * 与 /codex 共用同一个全局抽屉，不新造阅读界面。
 */
import { Link } from 'react-router-dom'
import { KIND_LABEL } from '../../core/codex'
import { codexById } from '../../data/codex'
import { TOPICS, TOPIC_ITEM_TOTAL } from '../../data/topics'
import { useCodexStore } from '../../store/useCodexStore'
import './topics.css'

export function TopicsPage() {
  const openEntry = useCodexStore((s) => s.open)

  return (
    <div className="topics-page">
      <header className="topics-head">
        <div>
          <Link className="topics-back" to="/">
            ← 朝代主页
          </Link>
          <h2 className="topics-title">主题速览</h2>
          <p className="topics-sub">
            {TOPICS.length} 个主题 · {TOPIC_ITEM_TOTAL} 个入口 · 全部来自既有条目，点开直接看档案
          </p>
        </div>
        <Link className="topics-to-codex" to="/codex">
          去档案总目检索 →
        </Link>
      </header>

      <div className="topics-scroll">
        {TOPICS.map((topic) => (
          <section key={topic.id} className="topic-block" aria-label={`${topic.name}主题`}>
            <div className="topic-head">
              <h3 className="topic-name">{topic.name}</h3>
              <p className="topic-question">{topic.question}</p>
            </div>
            <p className="topic-intro">{topic.intro}</p>
            <ul className="topic-list">
              {topic.items.map((item) => {
                const entry = codexById.get(item.id)
                /* 挂错 id 时不渲染空行：数据自检已在 topics.ts 里报警 */
                if (!entry) return null
                return (
                  <li key={item.id}>
                    <button type="button" className="topic-row" onClick={() => openEntry(entry.id)}>
                      <span className={`topic-kind is-${entry.kind}`}>{KIND_LABEL[entry.kind]}</span>
                      <span className="topic-main">
                        <span className="topic-entry-name">{entry.name}</span>
                        <span className="topic-why">{item.why}</span>
                      </span>
                      <span className="topic-meta">{entry.subtitle ?? ''}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
