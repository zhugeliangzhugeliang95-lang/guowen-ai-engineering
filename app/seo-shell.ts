import shell from '../shell.html?raw'
import {findCase} from '../public/src/models.js'
import {stories} from '../public/data/field-stories.js'
import {byOffer, rangeText, duration} from '../public/data/offers.js'

const SECURITY_HEADERS: Record<string, string> = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
}

function escHtml(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, (ch) =>
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch] || ch)
  )
}

type CaseRecord = {
  id: string
  n: number
  name: string
  brand: string
  city: string
  industry: string
  groupName: string
  title: string
  input: string
  output: string
  review: string
  trial: string
  fact: string
  m: {
    title: string
    question: string
    method: string
    test: string
    path: string[]
  }
}

type StoryRecord = {
  title: string
  request: string
  found: string
  design: string
  kpi: string
}

export function defaultShellResponse(): Response {
  return new Response(shell, {headers: SECURITY_HEADERS})
}

export function renderSeoShell(
  reqUrl: string,
  opts: {caseId?: string | null; solutionId?: string | null; fromSubpath?: boolean} = {}
): Response {
  const url = new URL(reqUrl)
  const origin = url.origin
  const rawCaseId = (opts.caseId || '').trim().toLowerCase()
  const rawSolId = (opts.solutionId || '').trim().toLowerCase()

  const foundCase = rawCaseId ? (findCase(rawCaseId) as CaseRecord | undefined) : undefined
  const foundOffer = !foundCase && rawSolId ? byOffer(rawSolId) : undefined

  if (opts.fromSubpath && rawCaseId && !foundCase) {
    let notFoundHtml = shell.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">')
    notFoundHtml = notFoundHtml.replace(
      '<main id="main" tabindex="-1"><div class="wrap boot">国文信息科技</div></main>',
      `<main id="main" tabindex="-1" data-initial-hash="#not-found-${escHtml(rawCaseId)}"><div class="wrap boot">未找到对应案例编号，正在为您打开案例目录…</div></main>`
    )
    return new Response(notFoundHtml, {status: 404, headers: SECURITY_HEADERS})
  }

  if (!foundCase && !foundOffer && !opts.fromSubpath) {
    const defaultOg = [
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="国文信息科技 · 企业 AI 工程与 FDE 驻场交付">`,
      `<meta property="og:title" content="国文信息科技 · 从一张旧单开始的企业 AI 工程与驻场交付">`,
      `<meta property="og:description" content="东莞市国文信息科技有限公司为制造与外贸团队定制确定性业务校验与 AI 工作流。72 小时拿历史旧单对账试跑，先看准确率再谈上线。">`,
      `<meta property="og:url" content="${escHtml(origin)}/">`,
      `<meta property="og:image" content="${escHtml(origin)}/assets/screen/fde.webp">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<link rel="canonical" href="${escHtml(origin)}/">`,
    ].join('\n')
    const enrichedHome = shell.replace('</title>', `</title>\n${defaultOg}`)
    return new Response(enrichedHome, {headers: SECURITY_HEADERS})
  }

  let html = shell
  if (opts.fromSubpath) {
    html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="/">')
  }

  if (foundCase) {
    const story = ((stories as Record<string, StoryRecord>)[foundCase.id]) || {
      title: foundCase.m.title,
      request: foundCase.m.question,
      found: foundCase.fact,
      design: foundCase.m.method,
      kpi: foundCase.m.test,
    }
    const code = foundCase.id.toUpperCase()
    const pageTitle = `${code} ${story.title} · ${foundCase.brand}公开业务研究 · 国文信息科技`
    const desc = `【${foundCase.city} · ${foundCase.industry}】${story.found} 配套工具「${foundCase.m.title}」产出「${foundCase.output}」，支持离线单文件试跑与 72 小时旧单验证。`
    const canonical = `${origin}/c/${foundCase.id}`
    const ogImage = `${origin}/assets/app/${foundCase.id}.webp`

    html = html
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escHtml(desc)}">`)
      .replace(/<title>[^<]*<\/title>/, `<title>${escHtml(pageTitle)}</title>`)

    const metaTags = [
      `<meta property="og:type" content="article">`,
      `<meta property="og:site_name" content="国文信息科技 · 企业 AI 工程">`,
      `<meta property="og:title" content="${escHtml(`${code}｜${story.title}`)}">`,
      `<meta property="og:description" content="${escHtml(desc)}">`,
      `<meta property="og:url" content="${escHtml(canonical)}">`,
      `<meta property="og:image" content="${escHtml(ogImage)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:title" content="${escHtml(`${code}｜${story.title}`)}">`,
      `<meta name="twitter:description" content="${escHtml(desc)}">`,
      `<meta name="twitter:image" content="${escHtml(ogImage)}">`,
      `<link rel="canonical" href="${escHtml(canonical)}">`,
    ].join('\n')

    html = html.replace('</title>', `</title>\n${metaTags}`)

    const ssrArticle = `<article class="wrap boot" data-ssr-case="${escHtml(foundCase.id)}">
      <p><small>${escHtml(code)} · ${escHtml(foundCase.city)} · ${escHtml(foundCase.industry)}（公开业务研究 · 虚构样本）</small></p>
      <h1>${escHtml(story.title)}</h1>
      <p>${escHtml(story.found)}</p>
      <p><strong>配套业务程序：</strong>${escHtml(foundCase.m.title)} → 产出「${escHtml(foundCase.output)}」</p>
      <p><strong>处理方法：</strong>${escHtml(foundCase.m.method)}</p>
      <p><strong>验收口径：</strong>${escHtml(foundCase.m.test)}</p>
      <p><strong>研究对象说明：</strong>${escHtml(foundCase.name)}。${escHtml(foundCase.fact)}（注：基于公开资料推演，未接入该企业内部系统。）</p>
    </article>`

    html = html.replace(
      '<main id="main" tabindex="-1"><div class="wrap boot">国文信息科技</div></main>',
      `<main id="main" tabindex="-1" data-initial-hash="#cases?case=${escHtml(foundCase.id)}">${ssrArticle}</main>`
    )
    return new Response(html, {headers: SECURITY_HEADERS})
  }

  if (foundOffer) {
    const pageTitle = `${foundOffer.name}（${rangeText(foundOffer.range)} · ${duration(foundOffer.weeks)}）· 国文信息科技`
    const desc = `${foundOffer.line} ${foundOffer.problem} 交付范围：${foundOffer.scope} 验收标准：${foundOffer.accept}`
    const canonical = `${origin}/?solution=${encodeURIComponent(foundOffer.id)}`
    const ogImage = `${origin}/assets/screen/fde.webp`

    html = html
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escHtml(desc)}">`)
      .replace(/<title>[^<]*<\/title>/, `<title>${escHtml(pageTitle)}</title>`)

    const metaTags = [
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="国文信息科技 · 企业 AI 工程">`,
      `<meta property="og:title" content="${escHtml(pageTitle)}">`,
      `<meta property="og:description" content="${escHtml(desc)}">`,
      `<meta property="og:url" content="${escHtml(canonical)}">`,
      `<meta property="og:image" content="${escHtml(ogImage)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<link rel="canonical" href="${escHtml(canonical)}">`,
    ].join('\n')

    html = html.replace('</title>', `</title>\n${metaTags}`)
    html = html.replace(
      '<main id="main" tabindex="-1"><div class="wrap boot">国文信息科技</div></main>',
      `<main id="main" tabindex="-1" data-initial-hash="#solutions?solution=${escHtml(foundOffer.id)}"><article class="wrap boot"><h1>${escHtml(foundOffer.name)}</h1><p>${escHtml(desc)}</p></article></main>`
    )
    return new Response(html, {headers: SECURITY_HEADERS})
  }

  return defaultShellResponse()
}
