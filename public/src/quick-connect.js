// Low-friction 20-second Engineer Direct Connect & "3 Desensitized Old Slips Free Trial" Drawer
import {$, esc, icon, saveText} from './common.js'
import {phone} from './offer-ui.js'
import {findCase} from './models.js'

const WECHAT_NUMBER = '18925589564'

function detectCurrentContext() {
  const [route, query = ''] = (location.hash.slice(1) || 'home').split('?')
  const p = new URLSearchParams(query)
  const c = findCase(p.get('case')) || findCase(p.get('work'))
  if (c) {
    return {
      caseId: c.id,
      industry: c.sector || 'manufacturing',
      pain: c.pain || 'docs',
      label: `${c.id.toUpperCase()} ${c.m.title}（${c.industry}）`,
      sampleHint: c.sample || `准备 3–5 份近期办结的脱敏「${c.input.slice(0, 18)}」与现行核对规则`
    }
  }
  const sol = p.get('solution')
  const solNames = {
    data: ['数据中台 · 多表对账', 'ledger', '准备 2–3 张需要关联核对的导出样表（脱敏）'],
    agents: ['AI 智能体 · 售前客服草稿', 'quote', '准备 5 条常见客户来信与现行价目/产品表（脱敏）'],
    rag: ['企业知识库 · 图纸手册检索', 'knowledge', '准备 1–2 份现行版与旧版手册或技术规范 PDF（脱敏）'],
    rpa: ['流程自动化 · 批量录单防重', 'docs', '准备 5 份日常手工录入的原始单据样张（脱敏）'],
    gateway: ['私有部署 · 内网模型与权限', 'workflow', '说明现有内网环境、岗位人数与保密边界要求']
  }
  if (sol && solNames[sol]) {
    return {
      caseId: 'solution:' + sol,
      industry: 'manufacturing',
      pain: solNames[sol][1],
      label: solNames[sol][0],
      sampleHint: solNames[sol][2]
    }
  }
  return {
    caseId: '',
    industry: p.get('industry') || 'manufacturing',
    pain: p.get('pain') || 'docs',
    label: route === 'delivery' ? '72 小时驻场原型试点' : '企业高频错漏工序 72 小时原型验证',
    sampleHint: '挑出团队每天重复核对、最怕出错的 3 张历史脱敏旧单（保留 1 张错单作盲测）'
  }
}

export function buildTrialCardText(ctx) {
  return [
    '您好，想和国文驻场工程师约一次「3 张脱敏旧单试跑评估」：',
    `参考方向：${ctx.label}`,
    `我们拟准备样本：${ctx.sampleHint}`,
    '当前单笔人工耗时约：＿＿ 分钟，每月约 ＿＿ 笔',
    '希望确认：72 小时原型能否跑通、人工复核边界及首期预算区间。',
    '方便沟通的时间：＿＿'
  ].join('\n')
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    ;(document.querySelector('dialog[open]') || document.body).appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

let dialogEl = null

export function openQuickConnect(overrideCaseId = '') {
  const baseCtx = detectCurrentContext()
  const c = overrideCaseId ? findCase(overrideCaseId) : null
  const ctx = c
    ? {
        caseId: c.id,
        industry: c.sector || 'manufacturing',
        pain: c.pain || 'docs',
        label: `${c.id.toUpperCase()} ${c.m.title}（${c.industry}）`,
        sampleHint: c.sample || `准备 3–5 份脱敏样本`
      }
    : baseCtx

  if (!dialogEl) {
    dialogEl = document.createElement('dialog')
    dialogEl.className = 'qc-modal'
    dialogEl.setAttribute('aria-labelledby', 'qc-title')
    dialogEl.addEventListener('click', e => {
      if (e.target === dialogEl) dialogEl.close()
    })
    document.body.appendChild(dialogEl)
  }

  const offline = globalThis.location?.protocol === 'file:'
  const serial = 'No.' + String(new Date().getMonth() + 1).padStart(2, '0') + String(new Date().getDate()).padStart(2, '0')

  dialogEl.innerHTML = `
  <div class="qc-head">
   <div>
    <div class="qc-head-meta"><span>国文现场工程师联络单</span><span>${esc(serial)}</span></div>
    <h2 id="qc-title">拿 3 张脱敏旧单，先看跑出来的效果</h2>
   </div>
   <button type="button" class="qc-close" data-qc-close aria-label="关闭窗口">×</button>
  </div>
  <div class="qc-body">
   <div class="qc-trial-card">
    <h3>当前对标场景：${esc(ctx.label)}</h3>
    <p>不用先写几十页需求文档。${esc(ctx.sampleHint)}，我们的驻场工程师用 20 分钟和经办人过一遍规则，评估是否值得做 72 小时原型。</p>
    <div class="qc-channel-actions" style="margin-top:10px">
     <button type="button" class="qc-mini-btn primary" data-qc-copy-brief>${icon('copy', 14)} 复制《旧单试跑沟通卡》</button>
     <a class="qc-mini-btn" href="#diagnosis${ctx.caseId && ctx.caseId.startsWith('gw-') ? '?case=' + encodeURIComponent(ctx.caseId) : ''}" data-qc-goto-diag>30 秒三联单测算预算 →</a>
    </div>
    <p class="qc-status" data-qc-brief-msg role="status" style="margin-top:6px"></p>
   </div>

   <div class="qc-direct-grid">
    <div class="qc-channel-box">
     <small>架构师微信同号（工作日 15 分钟内响应）</small>
     <strong>189 2558 9564</strong>
     <div class="qc-channel-actions">
      <button type="button" class="qc-mini-btn" data-qc-copy-wx>复制微信号添加</button>
     </div>
    </div>
    <div class="qc-channel-box">
     <small>电话直连驻场负责人（东莞 / 珠三角可上门）</small>
     <strong>189 2558 9564</strong>
     <div class="qc-channel-actions">
      <a class="qc-mini-btn" href="tel:+86${phone}">一键拨打电话</a>
     </div>
    </div>
   </div>

   ${
     offline
       ? `<p class="mini">当前为离线文件模式，请复制上方微信号或沟通卡直接联系架构师。</p>`
       : `<form class="qc-fast-form" data-qc-form novalidate>
      <h3>或留个微信号 / 手机号，让工程师回联您</h3>
      <div class="qc-form-row">
       <label class="qc-field"><span>企业或团队简称</span><input name="org" required maxlength="64" placeholder="例如：东莞某电子厂"></label>
       <label class="qc-field"><span>您的称呼</span><input name="contact" required maxlength="24" placeholder="例如：陈先生 / 李主管"></label>
       <label class="qc-field"><span>微信号 / 手机号 / 邮箱</span><input name="channel" required maxlength="100" spellcheck="false" placeholder="填微信号或手机号均可"></label>
       <label class="qc-field"><span>方便联系时段</span><select name="window"><option value="均可">均可</option><option value="工作日上午">工作日上午</option><option value="工作日下午">工作日下午</option></select></label>
      </div>
      <input name="website" hidden tabindex="-1" autocomplete="off">
      <label class="qc-consent"><input type="checkbox" name="consent" checked required><span>同意国文信息科技记录上述联系信息与当前浏览方向（${esc(ctx.label)}），仅用于本次方案回联。请勿填入商业机密。</span></label>
      <div class="qc-channel-actions">
       <button type="submit" class="btn accent" style="min-height:44px">登记回联，领取预约回执号</button>
      </div>
      <div class="qc-status" data-qc-form-msg role="status"></div>
     </form>`
   }
  </div>`

  $('[data-qc-close]', dialogEl).onclick = () => dialogEl.close()
  $('[data-qc-goto-diag]', dialogEl).onclick = () => dialogEl.close()

  const briefMsg = $('[data-qc-brief-msg]', dialogEl)
  $('[data-qc-copy-brief]', dialogEl).onclick = async () => {
    const ok = await copyToClipboard(buildTrialCardText(ctx))
    briefMsg.textContent = ok
      ? '已复制《旧单试跑沟通卡》，可直接粘贴发给国文架构师微信（18925589564）。'
      : '当前浏览器限制自动复制，已为您下载沟通卡文本。'
    if (!ok) saveText('国文信息科技-旧单试跑沟通卡.txt', buildTrialCardText(ctx))
  }

  $('[data-qc-copy-wx]', dialogEl).onclick = async e => {
    const btn = e.currentTarget
    const ok = await copyToClipboard(WECHAT_NUMBER)
    btn.textContent = ok ? '✓ 已复制 18925589564' : WECHAT_NUMBER
    briefMsg.textContent = ok ? '微信号 18925589564 已复制，打开微信「添加朋友」粘贴即可。' : ''
  }

  const form = $('[data-qc-form]', dialogEl)
  if (form) {
    let busy = false
    const msgEl = $('[data-qc-form-msg]', dialogEl)
    const setMsg = (txt, err = false) => {
      msgEl.textContent = txt
      msgEl.classList.toggle('is-err', err)
    }

    form.onsubmit = async e => {
      e.preventDefault()
      if (busy) return
      const fd = new FormData(form)
      const org = String(fd.get('org') || '').trim()
      const contact = String(fd.get('contact') || '').trim()
      const channel = String(fd.get('channel') || '').trim()
      const windowVal = String(fd.get('window') || '均可')
      const consent = fd.has('consent')

      if (!org || !contact || /[<>]/.test(org + contact + channel)) {
        setMsg('请填写企业简称与您的称呼。', true)
        return
      }
      const validChan =
        /^(\+?[\d -]{7,22}|[^\s@]+@[^\s@]+\.[^\s@]+|[a-zA-Z][a-zA-Z0-9_-]{5,23})$/.test(channel) &&
        (channel.includes('@') || /^[a-zA-Z]/.test(channel) || channel.replace(/\D/g, '').length >= 7)
      if (!validChan) {
        setMsg('请填写有效的手机号、微信号（6 位以上）或邮箱。', true)
        return
      }
      if (!consent) {
        setMsg('请勾选同意回联授权。', true)
        return
      }

      busy = true
      setMsg('正在登记回执…')
      try {
        const key = globalThis.crypto?.randomUUID ? crypto.randomUUID() : ''
        const res = await fetch('/api/requests', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            org,
            contact,
            channel,
            window: windowVal,
            consent: true,
            website: '',
            industry: ['trade', 'manufacturing', 'retail', 'service', 'chain', 'other'].includes(ctx.industry)
              ? ctx.industry
              : 'manufacturing',
            scale: 'small',
            pain: ['quote', 'knowledge', 'docs', 'support', 'workflow', 'ledger'].includes(ctx.pain)
              ? ctx.pain
              : 'docs',
            caseId: /^gw-(?:0[1-9]|[1-3]\d|40)$/.test(ctx.caseId) ? ctx.caseId : '',
            key
          })
        })
        const data = await res.json().catch(() => null)
        if (!res.ok || !data?.receipt) {
          setMsg(data?.error || '登记未成功，请直接复制上方微信号 18925589564 联系我们。', true)
        } else {
          form.innerHTML = `<div class="qc-receipt">
           <p><b>回联登记成功</b> · 回执编号 <b class="slip-no">${esc(data.receipt)}</b></p>
           <p style="margin-top:6px;font-size:0.9rem">驻场工程师将按「${esc(windowVal)}」与您联系，沟通「${esc(ctx.label)}」的旧单试跑安排。</p>
          </div>`
        }
      } catch {
        setMsg('当前处于静态预览或网络中断，请直接复制微信号 18925589564 或拨打电话联系。', true)
      } finally {
        busy = false
      }
    }
  }

  if (!dialogEl.open) dialogEl.showModal()
}
