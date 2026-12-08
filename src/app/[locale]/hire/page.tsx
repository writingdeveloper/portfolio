import type { ReactNode } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { PageTransition } from '@/components/ui/PageTransition'
import { Link } from '@/i18n/navigation'
import { SkillGrid } from '@/components/ui/SkillGrid'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { EvidencePanel } from '@/components/projects/EvidencePanel'
import { SITE_URL, CONTACT_EMAIL, LINKEDIN_URL } from '@/lib/constants'
import { getHireStats, HIRE_CASE_STUDIES } from '@/lib/projects'
import { generatePersonJsonLd, generateBreadcrumbJsonLd, safeJsonLd } from '@/lib/seo'
import aboutData from '../../../../content/about.json'
import resumeManifest from '../../../../content/resume-manifest.json'
import projectsData from '../../../../content/projects.json'
import type { Project, Skill } from '@/types/content'

// Same cadence as /about: the copy is static and the counts only move when
// projects.json does.
export const revalidate = 3600

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'hire' })
  const localePath = locale === 'ko' ? '' : `/${locale}`
  const pageUrl = `${SITE_URL}${localePath}/hire`
  const stats = getHireStats(projectsData.projects as Project[])
  const description = t('metaDescription', { ...stats })

  return {
    title: t('metaTitle'),
    description,
    openGraph: {
      url: pageUrl,
      title: t('metaTitle'),
      description,
      locale: locale === 'ko' ? 'ko_KR' : 'en_US',
      alternateLocale: locale === 'ko' ? ['en_US'] : ['ko_KR'],
      type: 'profile',
      images: [
        {
          url: `${SITE_URL}/api/og?title=${encodeURIComponent(t('title'))}&description=${encodeURIComponent(t('description'))}`,
          width: 1200,
          height: 630,
          alt: t('title'),
        },
      ],
    },
    alternates: {
      canonical: pageUrl,
      languages: {
        ko: `${SITE_URL}/hire`,
        en: `${SITE_URL}/en/hire`,
        'x-default': `${SITE_URL}/hire`,
      },
    },
  }
}

export default async function HirePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  return <HireContent />
}

/** One labelled line inside an offer column. */
function OfferRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="ledger-mono text-[10px] tracking-[0.25em] uppercase text-[var(--text-muted)]">{label}</dt>
      <dd className="mt-1.5 text-sm text-[var(--text-secondary)]">{children}</dd>
    </div>
  )
}

const DELIVERY_STAGES = [
  { key: 'decision', href: '/projects/devdeck#failure-investigation' },
  { key: 'verification', href: '/projects/citefirst' },
  { key: 'release', href: '/projects/creator-os' },
] as const

const RESUME_OPTIONS = [
  {
    file: 'Sihyeong-Lee-Resume.pdf',
    en: 'General / AI product engineering',
    ko: '일반 · AI 제품 엔지니어링',
  },
  {
    file: 'Sihyeong-Lee-Resume-DevEx.pdf',
    en: 'Developer experience',
    ko: '개발자 경험 · DevEx',
  },
  {
    file: 'Sihyeong-Lee-Resume-FDE.pdf',
    en: 'Forward-deployed engineering',
    ko: '현장형 · Forward-deployed',
  },
] as const

function HireContent() {
  const t = useTranslations('hire')
  const locale = useLocale()
  const projects = projectsData.projects as Project[]
  const stats = getHireStats(projects)
  const skills = aboutData.skills as Skill[]

  const caseStudies = HIRE_CASE_STUDIES.map((slug) => projects.find((p) => p.slug === slug)).filter((p): p is Project =>
    Boolean(p)
  )

  const personJsonLd = generatePersonJsonLd(locale)
  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: locale === 'ko' ? '홈' : 'Home', url: `${SITE_URL}${locale === 'ko' ? '' : '/en'}` },
    { name: t('title'), url: `${SITE_URL}${locale === 'ko' ? '' : '/en'}/hire` },
  ])

  const figures = [
    { value: stats.shipped, label: t('evidence.shipped') },
    { value: stats.playStore, label: t('evidence.playStore') },
    { value: stats.total, label: t('evidence.total') },
  ]

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }} />

      <div className="max-w-4xl mx-auto">
        <header className="mb-12">
          <h1 className="ledger-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">{t('title')}</h1>
          <p className="text-lg text-[var(--text-secondary)]">{t('description')}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[t('badgeRemote'), t('badgeNow')].map((badge) => (
              <span
                key={badge}
                className="ledger-mono text-[11px] tracking-[0.15em] px-3 py-1.5 rounded-full bg-[var(--bg-elevated)] text-[var(--accent-text)] border border-[var(--border-hover)]"
              >
                {badge}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent-text)] px-5 py-2.5 text-sm font-semibold text-[var(--bg-primary)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              {locale === 'ko' ? '이메일로 연락하기' : 'Email me'} →
            </a>
            <a
              href="#resume"
              className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-hover)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              {locale === 'ko' ? '이력서 PDF 보기' : 'View résumé options'} ↓
            </a>
          </div>
          <nav
            className="mt-5 flex flex-wrap items-center gap-2"
            aria-label={locale === 'ko' ? '이력서 PDF 다운로드' : 'Download résumés'}
          >
            {RESUME_OPTIONS.map((option, index) => (
              <a
                key={option.file}
                href={`/resume/${option.file}`}
                download={option.file}
                className={`inline-flex min-h-11 items-center rounded-md border px-3.5 py-2.5 text-xs font-medium transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                  index === 0
                    ? 'border-[var(--accent-text)] bg-[var(--accent-text)] text-[var(--bg-primary)]'
                    : 'border-[var(--border-hover)] text-[var(--text-primary)]'
                }`}
              >
                {locale === 'ko' ? option.ko : option.en} PDF ↓
              </a>
            ))}
          </nav>
          <a
            href={locale === 'ko' ? '/creative-ai' : '/en/creative-ai'}
            className="mt-5 inline-flex min-h-11 items-center rounded-md border border-[var(--border-hover)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)] hover:underline"
          >
            {locale === 'ko'
              ? 'Creative AI · 3D, 음악, 영상 작업 사례'
              : 'Creative AI · 3D, music and video case studies'}{' '}
            →
          </a>
        </header>

        <section id="resume" className="mb-12 grid scroll-mt-24 gap-5 lg:grid-cols-[1.1fr_1.9fr]">
          <div className="rounded-lg border border-[var(--border-default)] p-6">
            <h2 className="text-xl font-bold mb-4">{t('resume.heading')}</h2>
            <p className="mb-4 text-xs text-[var(--text-muted)]">
              {locale === 'ko' ? '영문 PDF · 문서 기준일' : 'English PDF · document snapshot'}:{' '}
              <time dateTime={resumeManifest.snapshotAt}>{resumeManifest.snapshotAt}</time>
            </p>
            <a
              href="/resume/Sihyeong-Lee-Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent-text)] px-4 py-2 text-sm font-semibold text-[var(--bg-primary)] transition-opacity hover:opacity-90"
            >
              {t('resume.primary')} ↗
            </a>
            <p className="ledger-mono mt-5 text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)]">
              {t('resume.specializedLabel')}
            </p>
            <div className="mt-2 flex flex-col gap-2 text-sm">
              <a
                href="/resume/Sihyeong-Lee-Resume-DevEx.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-text)] hover:underline"
              >
                {t('resume.devex')} ↗
              </a>
              <a
                href="/resume/Sihyeong-Lee-Resume-FDE.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-text)] hover:underline"
              >
                {t('resume.fde')} ↗
              </a>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-default)] p-6">
            <h2 className="text-xl font-bold mb-5">{t('experience.heading')}</h2>
            <div className="space-y-5">
              {(['soursea', 'itembox', 'geomec', 'casefarms'] as const).map((key) => (
                <div key={key}>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t(`experience.${key}.title`)}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {t(`experience.${key}.body`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Two offers, stated separately. A merged "open to opportunities"
            weakens both — a hiring manager and a client are looking for
            different sentences, so each gets their own column. */}
        <section className="mb-16 grid gap-px overflow-hidden rounded-lg bg-[var(--border-default)] sm:grid-cols-2">
          <div className="bg-[var(--bg-elevated)] p-6">
            <h2 className="ledger-display text-xl font-bold mb-5">{t('fulltime.heading')}</h2>
            <dl className="space-y-4">
              <OfferRow label={t('fulltime.rolesLabel')}>{t('fulltime.roles')}</OfferRow>
              <OfferRow label={t('fulltime.modeLabel')}>{t('fulltime.mode')}</OfferRow>
              <OfferRow label={t('fulltime.bringLabel')}>{t('fulltime.bring')}</OfferRow>
            </dl>
          </div>
          <div className="bg-[var(--bg-elevated)] p-6">
            <h2 className="ledger-display text-xl font-bold mb-5">{t('contract.heading')}</h2>
            <dl className="space-y-4">
              <OfferRow label={t('contract.workLabel')}>{t('contract.work')}</OfferRow>
              <OfferRow label={t('contract.modeLabel')}>{t('contract.mode')}</OfferRow>
              <OfferRow label={t('contract.startLabel')}>{t('contract.start')}</OfferRow>
            </dl>
          </div>
        </section>

        <section id="delivery-method" aria-labelledby="delivery-method-title" className="mb-12 scroll-mt-24">
          <h2 id="delivery-method-title" className="ledger-display mb-3 text-2xl font-bold">
            {t('approach.heading')}
          </h2>
          <p className="mb-6 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">{t('approach.intro')}</p>
          <div className="grid gap-4 md:grid-cols-3">
            {DELIVERY_STAGES.map((stage, index) => (
              <article
                key={stage.key}
                className="flex min-w-0 flex-col rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-5"
              >
                <span className="ledger-mono text-xs text-[var(--accent-text)]">0{index + 1}</span>
                <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                  {t(`approach.${stage.key}.title`)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {t(`approach.${stage.key}.body`)}
                </p>
                <Link
                  href={stage.href}
                  className="mt-auto inline-block pt-5 text-sm underline underline-offset-4 text-[var(--accent-text)]"
                >
                  {t(`approach.${stage.key}.link`)} →
                </Link>
              </article>
            ))}
          </div>
        </section>

        <EvidencePanel />

        {/* Counts are a secondary inventory, not proof of quality. */}
        <section className="mb-16">
          <h2 className="text-xl font-bold mb-6">{t('evidence.heading')}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {figures.map((f) => (
              <div key={f.label} className="rounded-lg border border-[var(--border-default)] p-5">
                <span className="ledger-display block text-3xl font-extrabold text-[var(--accent-text)]">
                  {f.value}
                </span>
                <span className="mt-1 block text-sm text-[var(--text-secondary)]">{f.label}</span>
              </div>
            ))}
          </div>

          <h3 className="text-sm font-medium text-[var(--text-secondary)] mt-10 mb-4">{t('evidence.caseHeading')}</h3>
          <div className="grid gap-6 sm:grid-cols-2">
            {caseStudies.map((project, i) => (
              <ProjectCard key={project.slug} project={project} priority={i < 2} />
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-xl font-bold mb-6">{t('stack')}</h2>
          <SkillGrid skills={skills} />
        </section>

        {/* Both links are already instrumented: mailto and linkedin.com both
            classify as contact_click (see Task 1), so this section's
            effectiveness is measurable without adding tracking code. */}
        <section>
          <h2 className="text-xl font-bold mb-6">{t('contactHeading')}</h2>
          <div className="grid gap-px overflow-hidden rounded-lg bg-[var(--border-default)] sm:grid-cols-2">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex flex-col gap-1 bg-[var(--bg-elevated)] p-5 transition-opacity hover:opacity-90"
            >
              <span className="ledger-mono text-[10px] tracking-[0.25em] uppercase text-[var(--text-muted)]">
                EMAIL
              </span>
              <span className="ledger-mono text-sm text-[var(--text-primary)]">{CONTACT_EMAIL}</span>
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-1 bg-[var(--bg-elevated)] p-5 transition-opacity hover:opacity-90"
            >
              <span className="ledger-mono text-[10px] tracking-[0.25em] uppercase text-[var(--text-muted)]">
                LINKEDIN
              </span>
              <span className="ledger-mono text-sm text-[var(--text-primary)]">in/sihyeonglee</span>
            </a>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
