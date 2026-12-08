/**
 * data/topics.ts —— 主题速览（批次 37）
 * ===========================================================================
 * 为什么做：走查里搜「米价」0 条——库在，但只按朝代/时间线组织，
 * 学习者是带着「制度怎么变」「打仗靠什么」这种问题来的。
 *
 * 五主题（与用户对齐后把「灾异」换成了「变革」，理由见下）：
 *   · 库里的灾异只有 4 条弱相关命中、没有独立条目，硬做会变成空页或凑数；
 *   · 「变革」有真货：王安石变法、戊戌变法、孝文帝迁都、两税法、一条鞭法、摊丁入亩……
 *   宁可换一个题目，也不拿空主题敷衍。
 *
 * 口径：**一条新史实都不造**，每个入口都是既有条目 id，这里只做「人工归题」。
 * 挂错题比缺题更糟——比如「焚书坑儒」放变革（思想控制）而不是制度。
 */
import { codexById } from './codex'

export interface TopicItem {
  id: string
  /** 一句话说明「为什么它在这个主题里」，不是条目摘要 */
  why: string
}

export interface Topic {
  id: string
  name: string
  /** 这个主题回答什么问题 */
  question: string
  intro: string
  items: TopicItem[]
}

export const TOPICS: Topic[] = [
  {
    id: 'institution',
    name: '制度',
    question: '国家是怎么组织的？',
    intro: '从分封到郡县、从察举到科举、从三省六部到军机处——权力怎么分、人怎么选、地方怎么管。',
    items: [
      { id: 'cx_fenfeng', why: '周天子把土地分给亲族功臣，天下由此成「诸侯」格局' },
      { id: 'cx_junxian', why: '秦以郡县代分封，中央直接管到县，两千年帝制的骨架' },
      { id: 'cx_tuien', why: '汉武帝用「推恩」把诸侯国越分越小，削藩不见刀兵' },
      { id: 'cx_chaju', why: '汉代靠地方举荐选官，乡里清议成了仕途的门槛' },
      { id: 'cx_jiupin', why: '九品中正把选官权交给门第，寒门由此难出头' },
      { id: 'cx_keju', why: '科举以考试取士，读书人第一次有了固定的上升通道' },
      { id: 'cx_sansheng', why: '唐制中书出令、门下封驳、尚书执行，权力互相咬合' },
      { id: 'cx_jiedushi', why: '节度使兼拥兵权财权，盛世边镇变成割据的种子' },
      { id: 'cx_fubing', why: '府兵制下兵农合一，国家不用养常备军也能打仗' },
      { id: 'cx_junjichu', why: '军机处把决策收进皇帝书房，内阁从此只办文书' },
      { id: 'cx_bianhu', why: '编户齐民把人钉在户籍上，赋役与治理都从这里起步' },
      { id: 'ev_guangwu', why: '退功臣、进文吏，政归尚书台——东汉集权的起点' },
      { id: 'ev_shangyang', why: '什伍连坐、军功爵、废井田——秦制的底子在这时打下' },
      { id: 'ev_zhangjuzheng', why: '考成法把官员考核变成硬指标，内阁首辅权压六部' },
      { id: 'ev_tanding', why: '丁银摊入田亩，人头税从此退出税制' },
      { id: 'cx_juntian', why: '按丁授田，土地与赋役第一次绑定' },
      { id: 'cx_tanding', why: '摊丁入亩：取消人头税的最后一步' },
      { id: 'cx_yitiao', why: '一条鞭法：赋役合一、计亩征银' },
      { id: 'cx_beijiu', why: '杯酒释兵权：用钱换兵权，宋朝收权的制度起点' },
      { id: 'cx_gaitu', why: '改土归流废世袭土司、设流官，西南边疆真正入版图' },
    ],
  },
  {
    id: 'livelihood',
    name: '民生',
    question: '普通人怎么活、国家怎么收钱？',
    intro: '钱怎么铸、粮怎么征、税怎么改——从五铢钱到交子，从租庸调到一条鞭法。',
    items: [
      { id: 'cx_wuzhu', why: '五铢钱通行七百年，是古代最成功的一次货币统一' },
      { id: 'cx_kaiyuan', why: '开元通宝废除以重量计钱，钱币从此论「文」' },
      { id: 'cx_jiaozi', why: '交子是世界最早的纸币，起于四川商人的信用' },
      { id: 'cx_juntian', why: '均田制按丁授田，赋役与土地第一次绑定' },
      { id: 'ev_liangshui', why: '两税法按资产分夏秋两次征收，课税对象从人丁转向财产' },
      { id: 'cx_yitiao', why: '一条鞭法把赋与役并为一条，计亩征银' },
      { id: 'ev_yitiaobian', why: '张居正推行一条鞭法的完整过程与后果' },
      { id: 'cx_tanding', why: '摊丁入亩把人头税并入田赋，生了孩子不再加税' },
      { id: 'cx_haijin', why: '海禁与一口通商：国家怎么用贸易管制换稳定' },
      { id: 'ev_kaiyuan', why: '开元盛世「米斗十钱」，盛世是可以用粮价丈量的' },
      { id: 'ev_zhenguan', why: '轻徭薄赋、断死刑二十九人，民生是治世最硬的指标' },
      { id: 'ev_kangqian', why: '滋生人丁永不加赋，人口在定额丁银下翻了数倍' },
      { id: 'ev_wenjing', why: '三十税一、屡免田租，文景先让民间富起来' },
      { id: 'ev_tanding', why: '丁银并入田赋，有田者多缴、无地者少缴' },
      { id: 'cx_bianhu', why: '编户齐民：人一上户籍，赋役就跟着来' },
      { id: 'ev_shangyang', why: '奖励耕织、重农抑商，秦国把力气压到田里' },
      { id: 'ev_guangwu', why: '释放奴婢、轻徭薄赋，光武让户口重新长起来' },
      { id: 'ev_zhangjuzheng', why: '清丈田亩、推广一条鞭，太仓粟可支十年' },
      { id: 'ev_qingli', why: '庆历新政里的厚农桑、减徭役，可惜一年多就废了' },
      { id: 'ev_anshi', why: '安史之乱一起，均田与租庸调俱坏，民生由盛转衰' },
    ],
  },
  {
    id: 'war',
    name: '战争',
    question: '仗是怎么打、怎么定胜负的？',
    intro: '以少胜多的、一战定国的、输掉一个时代的——挑那些真正改变格局的仗。',
    items: [
      { id: 'ev_chibi', why: '赤壁一把火，三分天下从口号变成事实' },
      { id: 'ev_feishui', why: '淝水之战：前秦百万之众，一退便不可复止' },
      { id: 'ev_baideng', why: '白登之围把汉匈关系钉进「和亲」轨道七十年' },
      { id: 'ev_qiguo', why: '七国之乱：中央与诸侯的一次总摊牌' },
      { id: 'bt_e_chu', why: '垓下之围，楚汉四年的最后一战' },
      { id: 'bt_e_zhao', why: '井陉破赵，韩信背水列阵的经典' },
      { id: 'bt_e_sanqin', why: '还定三秦：刘邦从汉中重新出关的第一步' },
      { id: 'bt_e_shu', why: '魏灭蜀：邓艾偷渡阴平，蜀汉四十余年而亡' },
      { id: 'bt_e_wu', why: '晋灭吴：楼船顺江而下，三国归于一统' },
      { id: 'bt_e_liaodong', why: '司马懿平辽东，用兵与耐心的一次示范' },
      { id: 'bt_e577', why: '周灭北齐，北朝统一的前夜' },
      { id: 'bt_ev_ming_dashun', why: '山海关之战：一个关口决定明清易代' },
      { id: 'bt_ev_ming_nanming', why: '扬州与南京：南明如何在一年里输光江南' },
      { id: 'bt_ev_ming_daxi', why: '西充之战，张献忠之死与清初西南乱局' },
      { id: 'ev_anshi', why: '安史之乱：八年战火，唐由盛转衰' },
      { id: 'ev_yapian', why: '鸦片战争：坚船利炮打开国门' },
      { id: 'ev_jiawu', why: '甲午战争：北洋海军覆没，马关割台赔款' },
      { id: 'bt_ev_song_yashan', why: '崖山海战：南宋的最后一战' },
    ],
  },
  {
    id: 'people',
    name: '人物',
    question: '关键时刻，谁做了什么选择？',
    intro: '不看脸谱，看他们在具体处境里说了什么、选了哪条路。',
    items: [
      { id: 'f_hanxin', why: '从胯下之辱到淮阴侯，再被赐死——本事与处境的拉扯' },
      { id: 'f_xiangyu', why: '力能扛鼎的西楚霸王，终究输在不肯过江东' },
      { id: 'f_zhangliang', why: '运筹帷幄的留侯，功成之后退得干净' },
      { id: 'f_xiaohe', why: '萧规曹随：定制度的人比打胜仗的人更影响长远' },
      { id: 'f_caocao', why: '治世能臣还是乱世奸雄，两种评价都落在同一批诏令上' },
      { id: 'f_zhugeliang', why: '出师表的「鞠躬尽瘁」，把政治责任写成个人许诺' },
      { id: 'f_simayi', why: '活得最久的那一个，把对手都等死了' },
      { id: 'f_dengai', why: '偷渡阴平灭蜀，却死在猜忌里' },
      { id: 'f_weizheng', why: '魏徵与太宗：一个敢谏，一个肯听，才叫贞观' },
      { id: 'f_guoziyi', why: '再造唐室而不居功，善终的少数功臣' },
      { id: 'f_yuefei', why: '「文臣不爱钱，武臣不惜死」，口号与政治现实的对撞' },
      { id: 'f_qinhui', why: '与岳飞相反的选择，也让南宋的制度选择变了形' },
      { id: 'f_wentianxiang', why: '「留取丹心照汗青」，忠义的最极端写法' },
      { id: 'f_lihongzhang', why: '办洋务、签条约，一个人扛不住一个时代' },
      { id: 'f_cixi', why: '垂帘听政四十七年，晚清制度的真实操作者' },
      { id: 'f_yuanshikai', why: '从北洋到帝制，民国初年那次最贵的误判' },
      { id: 'f_zhangjuzheng', why: '一条鞭法与考成法，十年首辅，死后被抄家' },
      { id: 'f_linzexu', why: '虎门销烟：禁烟与通商的正面碰撞' },
      { id: 'f_zhengchenggong', why: '驱荷兰、据台湾，海疆上的最后一个明政权' },
      { id: 'f_huoqubing', why: '封狼居胥，汉军骑兵的极限' },
      { id: 'f_guanzhong', why: '通货积财、九合诸侯，春秋第一相' },
      { id: 'f_shangyang', why: '变法强秦，自己却死于自己定的法' },
      { id: 'f_fanzhongyan', why: '庆历新政与「先天下之忧而忧」' },
      { id: 'f_yuqian', why: '土木之后守住京师，夺门之后被杀' },
      { id: 'f_xiean', why: '淝水捷报传来，他还在下棋' },
      { id: 'f_baozheng', why: '「关节不到，有阎罗包老」' },
      { id: 'f_simaqian', why: '一部《史记》，把纪传体写成了两千年正史的模板' },
      { id: 'f_wangxizhi', why: '兰亭一序，行书从此有了「天下第一」' },
      { id: 'f_taoyuanming', why: '不为五斗米折腰，归去来兮成了文人的退路' },
      { id: 'f_sushi', why: '诗文书画皆大家，一生被贬仍豁达' },
      { id: 'f_hairui', why: '上疏骂皇帝，巡抚摧豪强，「海青天」不是白叫的' },
      { id: 'f_guoshoujing', why: '授时历岁实与今公历相同，早了三百年' },
      { id: 'f_zhangheng', why: '浑天仪与地动仪，汉代科学的天花板' },
      { id: 'f_shenkuo', why: '《梦溪笔谈》记下活字印刷、指南针与石油' },
      { id: 'f_chaocuo', why: '削藩的主张，最后成了七国起兵的口号' },
      { id: 'f_zhufuyan', why: '推恩令：不削藩而藩自弱' },
      { id: 'f_banchao', why: '三十六人定鄯善，经营西域三十一年' },
      { id: 'f_suwu', why: '北海牧羊十九年，节旄尽落而不改' },
      { id: 'f_jiayi', why: '《过秦论》把秦亡归结为「仁义不施」' },
      { id: 'f_quyuan', why: '「举世混浊而我独清」，中国文人最早的孤愤' },
      { id: 'f_hanyu', why: '古文运动的主将，文起八代之衰' },
      { id: 'f_liuzongyuan', why: '永州八记与《捕蛇者说》，贬谪里写出的文章' },
      { id: 'f_zhuxi', why: '集理学大成，四书从此成为科举教科书' },
      { id: 'f_wangyangming', why: '知行合一、致良知，心学影响了整个东亚' },
      { id: 'f_kongzi', why: '「学而时习之」：儒家开口第一句' },
      { id: 'f_mengzi', why: '民贵君轻，后世谏臣的底气' },
      { id: 'f_laozi', why: '道法自然，中国思想里的另一条路' },
      { id: 'f_zhuangzi', why: '逍遥游与齐物论，把自由写成寓言' },
      { id: 'f_xunzi', why: '性恶与礼法，教出两个法家学生' },
      { id: 'f_lisi', why: '郡县、书同文、度量衡，秦制的执行者' },
    ],
  },
  {
    id: 'reform',
    name: '变革',
    question: '想改的人，改动了什么、又输在哪？',
    intro: '变法从来不只是政策问题——谁得利、谁受损、谁被得罪，决定它能不能活。',
    items: [
      { id: 'ev_wanganshi', why: '青苗、免役、保甲：一次想把国家变强的总改革' },
      { id: 'ev_wuxu', why: '一百零三天的变法，输在权力而不在方案' },
      { id: 'ev_qiandu', why: '孝文帝迁都洛阳，用搬家完成一次文明转向' },
      { id: 'ev_liangshui', why: '两税法：税制从人丁转向资产，是财政史的转折' },
      { id: 'ev_yitiaobian', why: '一条鞭法把实物劳役折成银子，税制走向货币化' },
      { id: 'cx_shutongwen', why: '书同文：统一文字比统一度量衡更深远' },
      { id: 'cx_fenshu', why: '焚书坑儒：用思想控制维持统治的第一次大规模尝试' },
      { id: 'cx_tanding', why: '摊丁入亩：取消人头税的最后一步' },
      { id: 'cx_gaitu', why: '改土归流用行政改造代替羁縻，边疆治理换了逻辑' },
      { id: 'cx_beijiu', why: '杯酒释兵权：用钱换兵权，宋朝国策由此定调' },
      { id: 'cx_junxian', why: '郡县制是后世每一次集权改革的底本' },
      { id: 'ev_shangyang', why: '战国最彻底的一次变法，秦因此强' },
      { id: 'ev_wangmang', why: '托古改制：改得太急太细，十五年而亡' },
      { id: 'ev_qingli', why: '庆历新政：十事条陈，一年而废' },
      { id: 'ev_zhangjuzheng', why: '考成法加一条鞭，人亡而政息' },
      { id: 'ev_tanding', why: '摊丁入亩：人头税并进土地税' },
      { id: 'ev_yangwu', why: '自强运动：学器物不改制度，甲午一败而终' },
      { id: 'ev_xinhai', why: '辛亥革命：两千年帝制的终点' },
      { id: 'cx_juntian', why: '均田制：按丁授田，国家直接分配土地' },
      { id: 'cx_keju', why: '科举制：以考试取士，门第让位于分数' },
    ],
  },

  {
    id: 'frontier',
    name: '边疆·外交',
    question: '王朝怎么和外面的世界打交道？',
    intro: '和亲、岁币、朝贡、条约——从长城到海疆，每一次对外选择都改写了版图与国运。',
    items: [
      { id: 'f_maodun', why: '冒顿单于：白登之后汉匈和亲格局的对手方' },
      { id: 'ev_baideng', why: '汉高祖被围七日，汉匈关系由战转和，和亲自此七十年' },
      { id: 'f_zhangqian', why: '两度出使西域，中原第一次知道「西域」有多大' },
      { id: 'f_weiqing', why: '收河南地、设朔方郡，汉朝把边防线推过河套' },
      { id: 'f_huoqubing', why: '河西、漠北两役，封狼居胥，骑兵追到瀚海' },
      { id: 'cx_gaitu', why: '土司改流官，西南边疆从羁縻走向直接治理' },
      { id: 'bt_e_liaodong', why: '司马懿平辽东，中原王朝对辽东的一次收束' },
      { id: 'ev_chanyuan', why: '岁币换和平，宋辽百余年无大战' },
      { id: 'ev_jingkang', why: '联金灭辽的算盘落空，北宋亡于外交失据' },
      { id: 'regime_p_liao', why: '契丹立国二百余年，与北宋分庭抗礼' },
      { id: 'regime_p_xixia', why: '党项据河西，在宋辽金之间做第三方' },
      { id: 'regime_p_jin', why: '女真灭辽灭北宋，把战火烧到淮河' },
      { id: 'ev_zhenghe', why: '七下西洋，朝贡体系走到最远处' },
      { id: 'cx_haijin', why: '从「片板不许下海」到广州一口通商' },
      { id: 'f_zhengchenggong', why: '驱荷兰、据台湾，海疆上的最后一个明政权' },
      { id: 'f_shilang', why: '澎湖一战定台湾，清廷设台湾府' },
      { id: 'ev_yapian', why: '《南京条约》开五口，条约体系自此开始' },
      { id: 'f_linzexu', why: '虎门销烟，禁烟与通商的正面碰撞' },
      { id: 'ev_yangwu', why: '总理衙门、海关、遣使——外交开始有近代机构' },
      { id: 'ev_jiawu', why: '马关条约割台赔款，列强瓜分接踵而至' },
    ],
  },
]

/* 开发期自检：挂到不存在的条目 id 时直接在控制台报出来。
   验收侧还有一条 UI 断言守同一件事——这里只是让错误在开发时更早出现。 */
if (import.meta.env.DEV) {
  const missing = TOPICS.flatMap((topic) => topic.items.map((item) => item.id)).filter(
    (id) => !codexById.has(id),
  )
  if (missing.length) console.warn('[topics] 主题里有不存在的条目 id：', missing)
}

/** 主题里出现的条目总数（页面头部展示用） */
export const TOPIC_ITEM_TOTAL = TOPICS.reduce((n, topic) => n + topic.items.length, 0)
