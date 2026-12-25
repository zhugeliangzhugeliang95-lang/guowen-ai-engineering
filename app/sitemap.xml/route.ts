import {projects} from '../../public/src/models.js'
import {offers} from '../../public/data/offers.js'

export const dynamic = 'force-dynamic'

function xmlEsc(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'}[c] || c)
  )
}

export function GET(request: Request) {
  const origin = new URL(request.url).origin
  const today = '2026-04-20'
  const urls: Array<{loc: string; priority: string}> = [
    {loc: `${origin}/`, priority: '1.0'},
    ...offers.map((o: {id: string}) => ({
      loc: `${origin}/?solution=${encodeURIComponent(o.id)}`,
      priority: '0.8',
    })),
    ...projects.map((c: {id: string}) => ({
      loc: `${origin}/c/${encodeURIComponent(c.id)}`,
      priority: '0.9',
    })),
  ]

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${xmlEsc(u.loc)}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`
  )
  .join('\n')}
</urlset>`

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
