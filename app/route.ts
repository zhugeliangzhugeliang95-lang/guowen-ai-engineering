// One HTML entry with SSR OpenGraph & deep-link metadata enrichment for ?case= and ?solution=.
import {renderSeoShell} from './seo-shell'

export const dynamic = 'force-dynamic'

export function GET(request: Request) {
  const url = new URL(request.url)
  const caseId = url.searchParams.get('case')
  const solutionId = url.searchParams.get('solution')
  return renderSeoShell(request.url, {caseId, solutionId, fromSubpath: false})
}
