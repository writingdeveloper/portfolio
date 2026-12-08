import { describe, it, expect } from 'vitest'
import {
  getHireStats,
  getPortfolioStats,
  getProjectCaseStudySections,
  projectExcerpt,
  hasIndexablePage,
  HIRE_CASE_STUDIES,
  HOME_GROUPS,
  PROJECT_SHOWCASE,
  SELECTED_WORK,
  partitionProjects,
  projectHref,
  sortProjectsFeaturedFirst,
} from '../projects'
import type { Project } from '@/types/content'
import projectsData from '../../../content/projects.json'

const p = (name: string, featured: boolean): Project => ({
  name,
  slug: name.toLowerCase(),
  descriptionKo: '',
  descriptionEn: '',
  techStack: [],
  status: 'active',
  featured,
})

describe('projectExcerpt', () => {
  it('preserves concise text unchanged and trims whitespace', () => {
    expect(projectExcerpt('  hello world  ')).toBe('hello world')
  })
  it('shortens long descriptions without removing the detail page copy', () => {
    const text = 'Accessible evidence for a shipped product. '.repeat(20)
    const excerpt = projectExcerpt(text, 110)
    expect(excerpt.length).toBeLessThanOrEqual(111)
    expect(excerpt.endsWith('…')).toBe(true)
  })
})

describe('sortProjectsFeaturedFirst', () => {
  it('places featured projects before non-featured', () => {
    const out = sortProjectsFeaturedFirst([p('A', false), p('B', true), p('C', false), p('D', true)])
    expect(out.map((x) => x.name)).toEqual(['B', 'D', 'A', 'C'])
  })

  it('preserves original order within each group (stable)', () => {
    const out = sortProjectsFeaturedFirst([p('A', true), p('B', true), p('C', false)])
    expect(out.map((x) => x.name)).toEqual(['A', 'B', 'C'])
  })

  it('does not mutate the input array', () => {
    const input = [p('A', false), p('B', true)]
    sortProjectsFeaturedFirst(input)
    expect(input.map((x) => x.name)).toEqual(['A', 'B'])
  })
})

// Deliberately a slug with no PROJECT_SHOWCASE entry, so "bare" stays bare.
// Reach for a real slug here and the negative cases start passing for the
// wrong reason.
const bare = {
  slug: 'a-project-with-no-showcase',
  screenshot: undefined,
  website: undefined,
  github: undefined,
  playStore: undefined,
  private: false,
} as const

describe('hasIndexablePage', () => {
  it('rejects a project that is nothing but a blurb', () => {
    expect(hasIndexablePage(bare)).toBe(false)
  })

  it.each([
    ['screenshot', { screenshot: '/images/projects/x.webp' }],
    ['website', { website: 'https://example.com' }],
    ['playStore', { playStore: 'https://play.google.com/store/apps/details?id=x' }],
    ['github', { github: 'https://github.com/writingdeveloper/x' }],
  ])('accepts a project that has a %s', (_label, extra) => {
    expect(hasIndexablePage({ ...bare, ...extra })).toBe(true)
  })

  it('accepts a bare project once a post links to it', () => {
    expect(hasIndexablePage(bare, true)).toBe(true)
  })

  // The Private rule withholds a private repo's URL from the page, so it is not
  // something the page offers and must not qualify it for the sitemap.
  it('does not count a private repo link, which the page never renders', () => {
    expect(
      hasIndexablePage({
        ...bare,
        private: true,
        github: 'https://github.com/writingdeveloper/secret',
      })
    ).toBe(false)
  })

  it('still accepts a private project that ships a public demo', () => {
    expect(
      hasIndexablePage({
        ...bare,
        private: true,
        github: 'https://github.com/writingdeveloper/secret',
        website: 'https://demo.example.com',
      })
    ).toBe(true)
  })

  // The case this rule exists for: private work with no public surface at all,
  // which therefore cannot qualify any other way. A showcase page is somewhere
  // to go, and "nowhere to go" is the whole test.
  it('accepts a private project whose page links to a showcase', () => {
    for (const slug of Object.keys(PROJECT_SHOWCASE)) {
      expect(
        hasIndexablePage({
          ...bare,
          slug,
          private: true,
          github: 'https://github.com/writingdeveloper/secret',
        }),
        `${slug} has a showcase page but was filtered out as thin`
      ).toBe(true)
    }
  })

  it('keeps every showcase entry pointing at a slug that exists', () => {
    const slugs = new Set((projectsData.projects as Project[]).map((p) => p.slug))
    for (const slug of Object.keys(PROJECT_SHOWCASE)) {
      expect(slugs.has(slug), `PROJECT_SHOWCASE names "${slug}", which is not a project`).toBe(true)
    }
  })
})

describe('projectHref', () => {
  it('leaves Korean unprefixed and prefixes every other locale', () => {
    expect(projectHref('drymora', 'ko')).toBe('/projects/drymora')
    expect(projectHref('drymora', 'en')).toBe('/en/projects/drymora')
  })
})

describe('getHireStats', () => {
  // No cast: getHireStats takes a Pick, so a fixture needs only the two fields
  // it reads. Forging a whole Project here would be noise.
  const sample = [
    { website: 'https://a.example.com' },
    { website: 'https://d.example.com' },
    { playStore: 'https://play.google.com/store/apps/details?id=b' },
    { website: 'https://c.example.com', playStore: 'https://play.google.com/store/apps/details?id=c' },
    {},
    {},
  ]

  it('counts only what a visitor can open right now', () => {
    // Two rows carry only a website, one carries only a Play Store listing, and
    // one carries both — four distinct rows with a public destination. The
    // last two rows stand for real work with no public destination — a
    // private build, or one that only has a repo. Nothing on them can be
    // clicked, so they must not be claimed as shipped product.
    expect(getHireStats(sample).shipped).toBe(4)
  })

  it('counts store listings separately', () => {
    expect(getHireStats(sample).playStore).toBe(2)
  })

  it('reports the whole ledger as the total', () => {
    expect(getHireStats(sample).total).toBe(6)
  })

  it('never claims more shipped than the ledger holds', () => {
    const stats = getHireStats(projectsData.projects as Project[])
    expect(stats.shipped).toBeLessThanOrEqual(stats.total)
    expect(stats.playStore).toBeLessThanOrEqual(stats.shipped)
    expect(stats.shipped).toBeGreaterThan(0)
  })
})

describe('HIRE_CASE_STUDIES', () => {
  // The page renders these by slug. If a project is renamed or dropped, fail
  // here rather than shipping a hire page with a hole in it.
  it.each(HIRE_CASE_STUDIES)('%s exists in projects.json', (slug) => {
    const found = (projectsData.projects as Project[]).find((p) => p.slug === slug)
    expect(found, `${slug} is missing from projects.json`).toBeDefined()
  })

  it('each case study has enough evidence to justify a detail page', () => {
    for (const slug of HIRE_CASE_STUDIES) {
      const project = (projectsData.projects as Project[]).find((item) => item.slug === slug)!
      expect(hasIndexablePage(project)).toBe(true)
    }
  })
})

describe('HOME_GROUPS', () => {
  // The home page resolves these slugs against the ledger and drops whatever
  // does not match, so both kinds of drift are silent: a slug that no longer
  // exists just disappears, and a project nobody listed never renders at all.
  // Neither shows up as an error, a warning, or a visibly broken page — which
  // is exactly why it has to fail here.
  const grouped = Object.values(HOME_GROUPS).flat()
  const ledger = (projectsData.projects as Project[]).map((p) => p.slug)

  it('lists every project in the ledger', () => {
    const listed = new Set(grouped)
    const missing = ledger.filter((slug) => !listed.has(slug))
    expect(missing, `not shown on the home page: ${missing.join(', ')}`).toEqual([])
  })

  it('names no project the ledger does not have', () => {
    const known = new Set(ledger)
    const ghosts = grouped.filter((slug) => !known.has(slug))
    expect(ghosts, `named on the home page but not a project: ${ghosts.join(', ')}`).toEqual([])
  })

  it('puts each project in exactly one group', () => {
    const seen = new Set<string>()
    const dupes = grouped.filter((slug) => (seen.has(slug) ? true : (seen.add(slug), false)))
    expect(dupes, `listed more than once: ${dupes.join(', ')}`).toEqual([])
  })
})

describe('portfolio selection and truthful stats', () => {
  it('counts builds, public destinations, Play Store listings, and featured work separately', () => {
    const sample = [
      { website: 'https://a.example.com', playStore: undefined, featured: true },
      { website: undefined, playStore: 'https://play.google.com/store/apps/details?id=b', featured: false },
      {
        website: 'https://c.example.com',
        playStore: 'https://play.google.com/store/apps/details?id=c',
        featured: true,
      },
      { website: undefined, playStore: undefined, featured: false },
    ]
    expect(getPortfolioStats(sample)).toEqual({ builds: 4, public: 3, playStore: 2, featured: 2 })
  })

  it('keeps selected work to six complementary projects in editorial order', () => {
    expect(SELECTED_WORK).toEqual(['minglestage', 'devdeck', 'studios', 'rentrights', 'citefirst', 'juicebar'])
    expect(new Set(SELECTED_WORK).size).toBe(6)
  })
})

describe('2026-10 verified source-backed research entries', () => {
  const ledger = projectsData.projects as Project[]
  it('does not conflate unfinished private prototypes with public releases', () => {
    for (const slug of ['railforge', 'project-strata', 'music-mv-studio']) {
      const project = ledger.find((item) => item.slug === slug)
      expect(project).toBeDefined()
      expect(project?.status).toBe('building')
      expect(project?.private).toBe(true)
      expect(project?.website).toBeUndefined()
      expect(project?.github).toBeUndefined()
      expect(project?.featured).toBe(false)
      expect(project?.caseStudy?.resultEn).toBeTruthy()
    }
  })
})

describe('JuiceBar ledger refresh', () => {
  const ledger = projectsData.projects as Project[]

  it('shows Creator OS as a restricted external pilot with a public read-only demo, not a paid launch', () => {
    const creator = ledger.find((project) => project.slug === 'creator-learning-os')
    expect(creator).toBeDefined()
    expect(creator?.status).toBe('building')
    expect(creator?.private).toBe(true)
    expect(creator?.website).toBe('https://creator.writingdeveloper.blog/demo')
    expect(creator?.descriptionEn).toContain('Testing-only')
    expect(creator?.caseStudy?.evidenceEn).toContain('without a provider model call')
  })

  it('adds BRAIN//VAT as a public demo without exposing a private repo', () => {
    const bvat = ledger.find((project) => project.slug === 'brain-vat-siege')
    expect(bvat).toBeDefined()
    expect(bvat?.website).toBe('https://brain-vat-siege.vercel.app')
    expect(bvat?.private).toBe(true)
    expect(bvat?.github).toBeUndefined()
    expect(bvat?.screenshot).toBe('/images/projects/brain-vat-siege.webp')
    expect(bvat?.caseStudy?.evidenceEn).toContain('66/90')
  })

  it('keeps JuiceBar in the expanded portfolio ledger', () => {
    expect(ledger).toHaveLength(54)
    const juicebar = ledger.find((project) => project.slug === 'juicebar')
    expect(juicebar).toBeDefined()
    expect(juicebar?.github).toBe('https://github.com/writingdeveloper/JuiceBar')
    expect(juicebar?.screenshot).toBe('/images/projects/juicebar.webp')
    expect(juicebar?.caseStudy?.evidenceEn).toBeTruthy()
  })

  it('shows the launched MingleStage product with a direct public destination', () => {
    const minglestage = ledger.find((project) => project.slug === 'minglestage')
    expect(minglestage?.status).toBe('launched')
    expect(minglestage?.website).toBe('https://minglestage.app')
    expect(minglestage?.private).toBe(true)
    expect(minglestage?.screenshot).toBe('/images/projects/minglestage.webp')
    expect(minglestage?.caseStudy?.evidenceEn).toMatch(/synthetic/)
  })

  it('links mv-analyzer to its public repository and demo', () => {
    const mv = ledger.find((project) => project.slug === 'mv-analyzer')
    expect(mv?.private).toBe(false)
    expect(mv?.github).toBe('https://github.com/writingdeveloper/mv-analyzer')
    expect(mv?.website).toBe('https://mv-analyzer.writingdeveloper.blog/')
  })

  it('keeps unreleased December 2026 work marked private and unfinished', () => {
    for (const slug of ['homeward-vessel', 'dad-eats-soup-again', 'last-signal', 'project-strata', 'railforge']) {
      const project = ledger.find((entry) => entry.slug === slug)
      expect(project?.status, slug).toBe('building')
      expect(project?.private, slug).toBe(true)
      expect(project?.website, slug).toBeUndefined()
    }
  })

  it('uses the selected-work list as the only featured set', () => {
    expect(new Set(ledger.filter((project) => project.featured).map((project) => project.slug))).toEqual(
      new Set(SELECTED_WORK)
    )
  })
})

describe('portfolio information architecture', () => {
  it('aligns hire case studies with browser workflows, release hardening, creator automation, and RAG', () => {
    expect(HIRE_CASE_STUDIES).toEqual(['soursea', 'creator-os', 'til-shorts', 'citefirst'])
  })

  it('partitions selected work in editorial order without duplicating it in the full ledger', () => {
    const projects = projectsData.projects as Project[]
    const { selected, rest } = partitionProjects(projects)
    expect(selected.map((project) => project.slug)).toEqual([...SELECTED_WORK])
    expect(rest.some((project) => SELECTED_WORK.includes(project.slug as (typeof SELECTED_WORK)[number]))).toBe(false)
    expect(selected.length + rest.length).toBe(projects.length)
  })
})

describe('project case-study sections', () => {
  it('returns Problem, Decision, Evidence, Result in order for the requested locale', () => {
    const juicebar = (projectsData.projects as Project[]).find((project) => project.slug === 'juicebar')!
    const sections = getProjectCaseStudySections(juicebar, 'ko')
    expect(sections.map((section) => section.key)).toEqual(['problem', 'decision', 'evidence', 'result'])
    expect(sections.every((section) => section.text.length > 0)).toBe(true)
    expect(sections[0].text).toBe(juicebar.caseStudy?.problemKo)
  })

  it('returns no sections for a project without case-study evidence', () => {
    const project = (projectsData.projects as Project[]).find((item) => !item.caseStudy)!
    expect(getProjectCaseStudySections(project, 'en')).toEqual([])
  })
})
