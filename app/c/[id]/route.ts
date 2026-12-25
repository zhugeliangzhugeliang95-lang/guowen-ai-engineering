import {renderSeoShell} from '../../seo-shell'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  context: {params: Promise<{id: string}> | {id: string}}
) {
  const resolved = await context.params
  return renderSeoShell(request.url, {caseId: resolved?.id || '', fromSubpath: true})
}
