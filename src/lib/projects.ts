import type { Project } from '@/types/content'

/** Concise catalogue copy; full detail remains on project-specific pages. */
export function projectExcerpt(description: string, maxLength = 220): string {
  const text = description.trim().replace(/\s+/g, ' ')
  if (text.length <= maxLength) return text
  const limit = text.slice(0, maxLength)
  const boundary = limit.lastIndexOf(' ')
  const cut = boundary >= maxLength * 0.6 ? boundary : maxLength
  return limit.slice(0, cut).trimEnd() + '…'
}

export const SELECTED_WORK = ['minglestage', 'devdeck', 'studios', 'rentrights', 'citefirst', 'juicebar'] as const

export type ProjectCaseStudyKey = 'problem' | 'decision' | 'evidence' | 'result'

export interface ProjectCaseStudySection {
  key: ProjectCaseStudyKey
  text: string
}

export function getProjectCaseStudySections(project: Project, locale: string): ProjectCaseStudySection[] {
  const study = project.caseStudy
  if (!study) return []
  const isKo = locale === 'ko'
  return [
    { key: 'problem', text: isKo ? study.problemKo : study.problemEn },
    { key: 'decision', text: isKo ? study.decisionKo : study.decisionEn },
    { key: 'evidence', text: isKo ? study.evidenceKo : study.evidenceEn },
    { key: 'result', text: isKo ? study.resultKo : study.resultEn },
  ]
}

export interface PortfolioStats {
  builds: number
  public: number
  playStore: number
  featured: number
}

export function getPortfolioStats(projects: Pick<Project, 'website' | 'playStore' | 'featured'>[]): PortfolioStats {
  return {
    builds: projects.length,
    public: projects.filter((project) => project.website || project.playStore).length,
    playStore: projects.filter((project) => project.playStore).length,
    featured: projects.filter((project) => project.featured).length,
  }
}

/** featured 프로젝트를 앞으로 정렬한다. 그룹 내 원래 순서는 보존(안정 정렬). */
export function sortProjectsFeaturedFirst(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured))
}

export function partitionProjects(projects: Project[]): { selected: Project[]; rest: Project[] } {
  const bySlug = new Map(projects.map((project) => [project.slug, project]))
  const selected = SELECTED_WORK.map((slug) => bySlug.get(slug)).filter((project): project is Project =>
    Boolean(project)
  )
  const selectedSlugs = new Set(selected.map((project) => project.slug))
  return { selected, rest: projects.filter((project) => !selectedSlugs.has(project.slug)) }
}

/**
 * schema.org applicationCategory per shipped app.
 *
 * Shared by the projects list and each project's own page — two places
 * describing the same app to the same crawler must not disagree, which is
 * exactly what happens when a map like this is copied. Anything unlisted falls
 * back per generator (Lifestyle for stores, WebApplication for sites).
 */
export const APP_CATEGORY: Record<string, string> = {
  drymora: 'HealthApplication',
  healframe: 'HealthApplication',
  kindling: 'HealthApplication',
  'receipt-tracker': 'FinanceApplication',
  coinrace: 'GameApplication',
}

/** Locale-aware path to a project's own page. */
export function projectHref(slug: string, locale: string): string {
  return locale === 'ko' ? `/projects/${slug}` : `/${locale}/projects/${slug}`
}

/**
 * Projects that have a page on this site showing the work itself.
 *
 * A private project publishes no repo link, and some have no website either,
 * which leaves the detail page as a description with nowhere to go — exactly
 * the shape `hasIndexablePage` filters out of the sitemap. Where a showcase
 * page exists on this site, this points the detail page at it.
 *
 * Locale-relative, so callers join it to their own locale prefix. Kept here
 * rather than as a slug check inside the page for the same reason
 * APP_CATEGORY lives here: one map beats a conditional copied per call site.
 */
export const PROJECT_SHOWCASE: Record<string, string> = {
  studios: '/studio',
}

/**
 * Is there anything on this project's page beyond the blurb?
 *
 * Every project gets a page, but a handful are a name, two lines of
 * description and some tech chips — no image, nowhere to go, because the work
 * is private and has no public surface. Those are thin pages. Listing them in
 * the sitemap spends crawl budget asking Google to rank something it files
 * under "crawled - currently not indexed", and a fifth of the sitemap reading
 * that way is a signal about the whole site.
 *
 * They stay reachable from /projects and keep working as permalinks — they
 * just aren't advertised as pages worth ranking. Note the code link follows
 * the Private rule: a private repo's URL is withheld from the page, so it
 * cannot count as something the page offers.
 *
 * A showcase page counts too, and for the same reason the rest of this list
 * does: "nowhere to go" stops being true the moment the page carries a link
 * to a substantial page of its own. This is what un-thins `studios`, whose
 * work is private and therefore had no other way to qualify.
 */
export function hasIndexablePage(
  project: Pick<Project, 'slug' | 'screenshot' | 'website' | 'github' | 'playStore' | 'private'>,
  hasRelatedPost = false
): boolean {
  const codeLink = project.private ? undefined : project.github
  return Boolean(
    project.screenshot ||
    project.website ||
    project.playStore ||
    codeLink ||
    PROJECT_SHOWCASE[project.slug] ||
    hasRelatedPost
  )
}

export interface HireStats {
  /** Products with a destination a visitor can open right now. */
  shipped: number
  /** Android apps with a Play Store listing. */
  playStore: number
  /** Everything in the ledger, shipped or not. */
  total: number
}

/**
 * The counts the hire page claims.
 *
 * `shipped` deliberately counts a public destination rather than the `launched`
 * and `active` statuses, which together are a larger and more flattering
 * number. A hire page invites "show me", and only a row with a website or a
 * store listing survives that. Deriving these from the ledger — the way the
 * about page derives its project count — means the page cannot drift out of
 * date behind the data.
 */
export function getHireStats(projects: Pick<Project, 'website' | 'playStore'>[]): HireStats {
  return {
    shipped: projects.filter((p) => p.website || p.playStore).length,
    playStore: projects.filter((p) => p.playStore).length,
    total: projects.length,
  }
}

/**
 * Four projects that make the revenue story legible at a glance: browser-driven
 * product workflows, agent tooling, measured RAG, and MCP/GPU infrastructure.
 * Chosen for engineering evidence that maps directly to contract work.
 * A slug that stops resolving fails the test suite rather than the page.
 */
export const HIRE_CASE_STUDIES = ['soursea', 'creator-os', 'til-shorts', 'citefirst'] as const

/**
 * How the home page's ALL WORK section groups the ledger, in render order.
 *
 * Only the first six of each list render (the rest collapse into "+N more"), so
 * order is editorial, not incidental: appending new work to the end would have
 * hidden the newest and strongest entries behind older ones. Each group leads
 * with what a first-time reader should see — the playable public case study and
 * the two games in active development, the live product, the one public repo
 * with measured results — and trails off into the long tail.
 *
 * It lives here rather than in the page for the reason APP_CATEGORY does, plus
 * one the page could not offer: the home page silently drops a slug it cannot
 * resolve and silently omits a project nobody listed, so the only thing that
 * catches a drifted list is a test, and a test needs this importable without
 * pulling in React.
 */
export const HOME_GROUPS: Record<'products' | 'games' | 'tools', string[]> = {
  products: [
    'minglestage',
    'soursea',
    'creator-os',
    'healframe',
    'drymora',
    'toolsmith',
    'rentrights',
    'receipt-tracker',
    'fitcheck',
    'zodiacly',
    'transit-la',
    'kindling',
    'growgle',
    'life-library',
    'civic-progress-la',
    'argus-fusion',
    'observer-of-lines',
  ],
  games: [
    'brain-vat-siege',
    'homeward-vessel',
    'dad-eats-soup-again',
    'coinrace',
    'wishing-stones',
    'hoverslam',
    'project-strata',
    'railforge',
    'last-signal',
    'normandy-cliff-defense',
    'tantrum-tower',
    'mini-games',
    'unclog-la',
    'youtube-rhythm-game',
    'liminal-bestiary',
    'studio-apartment',
  ],
  tools: [
    'citefirst',
    'juicebar',
    'devdeck',
    'studios',
    'til-shorts',
    'mv-analyzer',
    'music-mv-studio',
    'grocery-agent-reliability-lab',
    'projector-hand-control',
    'sitedeck',
    'marketdeck',
    'notro',
    'unitwise',
    'amazon-chat-archiver',
    'sitesmith',
    'kl125-controller',
    'ai-4080-ops',
    'nag-coach',
    'piano-scribe',
    'comfyui-web',
    'shipwright',
    'dont-touch',
  ],
}
