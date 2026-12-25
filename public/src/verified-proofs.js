// Tiered Production & Field Verification Ledger
// Strictly separates live self-developed production systems from anonymized field prototypes
// and the 40 public research models — zero fabricated client endorsements.
import {esc, icon} from './common.js'

export const LIVE_WORKBENCH_URL = 'https://fde-workbench.yunnianfilm.workers.dev'

export const verifiedProofs = [
  {
    code: 'SYS-01',
    tier: 'live-sys',
    tierLabel: '自研投产系统 · 在线运行',
    wide: true,
    title: '国文 FDE 企业拓客与驻场交付工作台',
    summary: '国文工程师日常使用的生产级业务底座：归集全国 56,139 家公开企业线索与 19,525 个核验地图点位，串联 14 阶段客户跟进、Held-Karp 每日拜访最短路径规划、现场演示与结构化 SOW 报价建议书。',
    input: '目标城市行业筛选、每日计划拜访企业与现场确认需求',
    boundary: '地址分级核验（区分核实门牌与公开点位），报价与验收条款全确定性计算',
    verifyText: '在线打开真实工作台',
    verifyHref: LIVE_WORKBENCH_URL,
    external: true,
    subText: '体验最短路线规划',
    subHref: LIVE_WORKBENCH_URL + '/#trip'
  },
  {
    code: 'SYS-02',
    tier: 'live-sys',
    tierLabel: '自研投产系统 · 浏览器实测',
    wide: true,
    title: '国文 GFD 11 合 1 确定性业务核算工具箱',
    summary: '严格执行「非结构化提取归模型、金额与库存算账归确定性代码、异常放行归人工复核」。内置外贸询盘核价、采购三单匹配、工单缺料、双表对账、林业小班制卡等 11 套零幻觉核算模块。',
    input: '两套口径不一的业务表格、采购收货明细或外语询盘条目',
    boundary: '100% 确定性代码公式执行算账，任何币种/单位/数量冲突强制拦截待审',
    verifyText: '当场改数运行 11 套工具',
    verifyHref: '#demo?tool=inquiry',
    external: false,
    subText: '看自研项目对账实测',
    subHref: '#cases?type=own'
  },
  {
    code: 'PILOT-01',
    tier: 'field-pilot',
    tierLabel: '典型落地工序 · 脱敏样板',
    wide: false,
    title: '工程招投标与环评报告 · 百页红线核查与分项联校',
    summary: '针对百页编制说明、公示稿与监测源表分开流转易出前后矛盾的痛点，逐项比对正文合计数、分项明细与资质效期，输出带原文定位的差异底表。',
    input: '多版 Word / PDF 报告正文与配套 Excel 源数据分表',
    boundary: '跨表求和与阈值校核由代码执行，定性表述由项目负责人签认',
    verifyText: '试跑两稿逐项对读 (GW-07)',
    verifyHref: '#cases?case=gw-07',
    external: false,
    subText: '林业小班制卡核算',
    subHref: '#demo?tool=card'
  },
  {
    code: 'PILOT-02',
    tier: 'field-pilot',
    tierLabel: '典型落地工序 · 脱敏样板',
    wide: false,
    title: '外贸制造出海 · 多语种选品规格库与询盘拆单',
    summary: '将散落在 Excel 与聊天记录里的多语种技术参数、包装袋长翻边、地区耗材型号整理成自助选型页与核价台，减少跨时区反复追问参数。',
    input: '外语客户询样邮件、产品规格表与阶梯报价规则',
    boundary: '缺交货地或特殊工艺先生成追问草稿，销售确认前绝不自动对外发价',
    verifyText: '试跑双语打样核对 (GW-04)',
    verifyHref: '#cases?case=gw-04',
    external: false,
    subText: '海外耗材询样目录 (GW-14)',
    subHref: '#cases?case=gw-14'
  },
  {
    code: 'PILOT-03',
    tier: 'field-pilot',
    tierLabel: '典型落地工序 · 脱敏样板',
    wide: false,
    title: '电子试产与供应链 · BOM 位号冲突、换料与三单核销',
    summary: '围绕贴片试产与器材流转高频错漏，提供电路板漏料定位、BOM 替代料变更拆解与分批出库回箱核销，支持直接导入 Excel 样表逐笔复核。',
    input: '工程 BOM 清单、新旧图纸版次或分批出入库扫码记录',
    boundary: '同数换件与位号重漏逐行标红，采购与仓管人工确认后导出交接单',
    verifyText: '试跑电路板漏料定位 (GW-02)',
    verifyHref: '#cases?case=gw-02',
    external: false,
    subText: '换料影响清单 (GW-22)',
    subHref: '#cases?case=gw-22'
  }
]

function renderProofCard(item) {
  const extAttr = item.external ? ' target="_blank" rel="noopener noreferrer"' : ''
  return `<article class="proof-card${item.wide ? ' is-wide' : ''}">
  <div>
   <div class="proof-card-top">
    <span class="proof-code">${esc(item.code)}</span>
    <span class="proof-badge is-${esc(item.tier)}">${esc(item.tierLabel)}</span>
   </div>
   <h3>${esc(item.title)}</h3>
   <p class="proof-summary">${esc(item.summary)}</p>
  </div>
  <div>
   <dl class="proof-meta-dl">
    <div><dt>输入材料</dt><dd>${esc(item.input)}</dd></div>
    <div><dt>工程边界</dt><dd>${esc(item.boundary)}</dd></div>
   </dl>
   <div class="proof-actions" style="margin-top:14px">
    <a class="btn accent thin" href="${esc(item.verifyHref)}"${extAttr}>${esc(item.verifyText)}${item.external ? ' ↗' : ''}</a>
    <a class="inline" href="${esc(item.subHref)}"${item.external ? extAttr : ''}>${esc(item.subText)}</a>
   </div>
  </div>
 </article>`
}

export function homeProofSection() {
  return `<section class="proof-band" id="verified-systems" aria-labelledby="proof-heading">
  <div class="wrap">
   <header class="proof-head">
    <div>
     <p class="origin">工程实证与证据分级</p>
     <h2 id="proof-heading">不止有行业原型，<br>更有真实在跑的交付底座</h2>
    </div>
    <p>我们将展示内容严格分为两层：上方为国文自研并持续在线运行的生产系统与高频落地工序样板；下方 40 套作品为基于公开资料独立开发的行业研究原型，方便您按工序对号入座。</p>
   </header>
   <div class="proof-tier-tabs">
    <div class="proof-legend">
     <span><b class="proof-badge is-live-sys">自研投产系统</b> 真实线上运行代码与自有业务引擎</span>
     <span><b class="proof-badge is-field-pilot">典型落地工序</b> 检索归模型、算账归代码、签字归人工</span>
    </div>
    <button type="button" class="inline" data-quick-connect>${icon('copy', 15)} 拿您的 3 张脱敏旧单免费试跑一次 →</button>
   </div>
   <div class="proof-grid">
    ${verifiedProofs.map(renderProofCard).join('')}
   </div>
  </div>
 </section>`
}

export function libraryProofStrip() {
  return `<div class="wrap">
  <div class="lb-proof-strip" aria-label="生产级底座与案例分层说明">
   <p><b>先看真实投产系统，再按工序挑原型：</b>国文自研「5.6 万企业拓客与拜访交付工作台」与「GFD 11 合 1 确定性核算台」已在线运行；下方 40 套作品为公开业务模拟原型。 <small>（均可直接打开动手操作）</small></p>
   <div class="lb-proof-links">
    <a class="inline" href="${LIVE_WORKBENCH_URL}" target="_blank" rel="noopener noreferrer">打开 FDE 交付工作台 ↗</a>
    <a class="inline" href="#cases?type=own">自研核算项目</a>
    <button type="button" class="inline" data-quick-connect>发 3 张旧单试跑</button>
   </div>
  </div>
 </div>`
}
