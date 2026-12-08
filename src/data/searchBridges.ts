/**
 * data/searchBridges.ts —— 白话检索的「人话桥」（批次 41）
 * ===========================================================================
 * 走查里的痛点：搜「米价」0 条。库里讲粮价、讲赋税、讲兵役的条目都在，
 * 但正文与标题用的不是用户嘴里的词。**不引入同义词引擎**（会破坏「字面命中」口径、
 * 也容易召回垃圾），人工写一张小桥表：用户的大白话 → 既有条目 id。
 *
 * 规则：
 *   · 每条桥的 ids 必须是**既有**条目（verify 会逐条断言可解析）；
 *   · 只在「条目 0 命中」时兜底展示，不插进正常结果、不参与命中计数；
 *   · 桥是索引，不是史实——不许借这里塞正文里没有的说法。
 */
import { codexById } from './codex'
import type { CodexEntry } from '../core/codex'

export interface SearchBridge {
  /** 用户可能输入的说法（短词，越长越具体） */
  terms: string[]
  /** 该说法下的既有条目（按推荐顺序） */
  ids: string[]
}

export const SEARCH_BRIDGES: SearchBridge[] = [
  { terms: ['米价', '粮价', '物价', '粮食价格'], ids: ['ev_zhenguan', 'ev_kaiyuan'] },
  { terms: ['赋税', '收税', '交税', '税收', '税'], ids: ['ev_liangshui', 'ev_yitiaobian', 'cx_yitiao', 'cx_tanding'] },
  { terms: ['兵役', '当兵', '征兵', '军队'], ids: ['cx_fubing', 'cx_jiedushi'] },
  { terms: ['选官', '当官', '做官', '考试'], ids: ['cx_keju', 'cx_jiupin', 'cx_chaju'] },
  { terms: ['土地', '分地', '田制'], ids: ['cx_juntian', 'cx_fenfeng'] },
  { terms: ['铜钱', '货币', '纸币', '钱'], ids: ['cx_wuzhu', 'cx_kaiyuan', 'cx_jiaozi'] },
  { terms: ['和亲', '匈奴'], ids: ['ev_baideng', 'f_maodun', 'f_huoqubing', 'f_weiqing'] },
  { terms: ['西域', '丝路', '丝绸之路'], ids: ['f_zhangqian'] },
  { terms: ['海禁', '闭关', '通商'], ids: ['cx_haijin', 'ev_yangwu'] },
  { terms: ['台湾'], ids: ['f_zhengchenggong', 'f_shilang'] },
  { terms: ['条约', '割地', '赔款'], ids: ['ev_yapian', 'ev_jiawu'] },
  { terms: ['变法', '改革'], ids: ['ev_shangyang', 'ev_wanganshi', 'ev_wuxu', 'ev_zhangjuzheng', 'ev_qingli', 'ev_qiandu'] },
  { terms: ['商鞅', '卫鞅'], ids: ['ev_shangyang'] },
  { terms: ['文景', '三十税一'], ids: ['ev_wenjing'] },
  { terms: ['王田', '井田'], ids: ['ev_wangmang'] },
  { terms: ['摊丁', '人头税'], ids: ['ev_tanding', 'cx_tanding'] },
  { terms: ['管仲', '鲍叔牙'], ids: ['f_guanzhong'] },
  { terms: ['范仲淹', '岳阳楼'], ids: ['f_fanzhongyan'] },
  { terms: ['于谦', '北京保卫战'], ids: ['f_yuqian'] },
  { terms: ['谢安', '东山再起'], ids: ['f_xiean'] },
  { terms: ['包拯', '包青天'], ids: ['f_baozheng'] },
  { terms: ['司马迁', '史记'], ids: ['f_simaqian'] },
  { terms: ['王羲之', '兰亭序'], ids: ['f_wangxizhi'] },
  { terms: ['陶渊明', '归去来兮'], ids: ['f_taoyuanming'] },
  { terms: ['苏轼', '苏东坡'], ids: ['f_sushi'] },
  { terms: ['海瑞', '海青天'], ids: ['f_hairui'] },
  { terms: ['郭守敬', '授时历'], ids: ['f_guoshoujing'] },
  { terms: ['张衡', '地动仪'], ids: ['f_zhangheng'] },
  { terms: ['沈括', '梦溪笔谈'], ids: ['f_shenkuo'] },
  { terms: ['晁错', '削藩'], ids: ['f_chaocuo'] },
  { terms: ['主父偃', '推恩令'], ids: ['f_zhufuyan'] },
  { terms: ['班超', '投笔从戎'], ids: ['f_banchao'] },
  { terms: ['苏武', '牧羊'], ids: ['f_suwu'] },
  { terms: ['贾谊', '过秦论'], ids: ['f_jiayi'] },
  { terms: ['屈原', '离骚'], ids: ['f_quyuan'] },
  { terms: ['韩愈', '古文运动'], ids: ['f_hanyu'] },
  { terms: ['柳宗元', '永州八记'], ids: ['f_liuzongyuan'] },
  { terms: ['朱熹', '理学'], ids: ['f_zhuxi'] },
  { terms: ['王阳明', '心学'], ids: ['f_wangyangming'] },
  { terms: ['孔子', '论语'], ids: ['f_kongzi'] },
  { terms: ['孟子', '仁政'], ids: ['f_mengzi'] },
  { terms: ['老子', '道德经'], ids: ['f_laozi'] },
  { terms: ['庄子', '逍遥游'], ids: ['f_zhuangzi'] },
  { terms: ['荀子', '性恶'], ids: ['f_xunzi'] },
  { terms: ['李斯', '焚书'], ids: ['f_lisi', 'cx_fenshu'] },
  { terms: ['盛世'], ids: ['ev_zhenguan', 'ev_kaiyuan', 'ev_kangqian'] },
  { terms: ['亡国', '灭亡'], ids: ['ev_jingkang', 'ev_xinhai'] },
  { terms: ['边疆', '边境', '边患'], ids: ['ev_chanyuan', 'cx_gaitu', 'bt_e_liaodong'] },
  { terms: ['外交', '朝贡'], ids: ['ev_zhenghe', 'ev_yangwu', 'ev_yapian'] },
  { terms: ['女皇', '武则天'], ids: ['tang_wuzetian'] },
  { terms: ['水战', '海战', '水军'], ids: ['ev_chibi', 'bt_ev_song_yashan', 'ev_jiawu'] },
  { terms: ['迁都'], ids: ['ev_qiandu'] },
  { terms: ['篡位', '改朝换代', '黄袍加身'], ids: ['ev_chenqiao', 'ev_xuanwumen'] },
  { terms: ['书同文', '文字'], ids: ['cx_shutongwen'] },
  { terms: ['起义', '造反'], ids: ['ev_xinhai', 'f_chensheng'] },
  { terms: ['人口', '生孩子', '丁税'], ids: ['ev_kangqian', 'cx_tanding', 'cx_bianhu'] },
  { terms: ['集权', '皇帝怎么管', '中央'], ids: ['cx_junxian', 'cx_sansheng', 'cx_junjichu'] },
]

export interface BridgeSuggestion {
  /** 命中的那个说法（展示用） */
  term: string
  entry: CodexEntry
}

/** 命中规则：完全相等；或查询 ≥2 字时双向包含（「米价」↔「米价」，「收税」↔「税」） */
function hits(term: string, q: string): boolean {
  if (q === term) return true
  return q.length >= 2 && (term.includes(q) || q.includes(term))
}

/**
 * 按查询词给兜底建议：最多 limit 条，跨桥去重（同一个条目只出现一次，保留先命中的说法）。
 * 空查询返回空数组。
 */
export function suggestByBridge(query: string, limit = 6): BridgeSuggestion[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const out: BridgeSuggestion[] = []
  const seen = new Set<string>()
  for (const bridge of SEARCH_BRIDGES) {
    const term = bridge.terms.find((t) => hits(t.toLowerCase(), q))
    if (!term) continue
    for (const id of bridge.ids) {
      if (seen.has(id)) continue
      const entry = codexById.get(id)
      if (!entry) continue
      seen.add(id)
      out.push({ term, entry })
      if (out.length >= limit) return out
    }
  }
  return out
}

/* 开发期自检：桥表挂到不存在的条目 id 时直接报 error（dev 控制台 / verify 的 console.error 断言都会红） */
if (import.meta.env.DEV) {
  const missing = SEARCH_BRIDGES.flatMap((b) => b.ids).filter((id) => !codexById.has(id))
  if (missing.length) console.error('[searchBridges] 悬空 id：', missing)
}
