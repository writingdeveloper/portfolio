import type { Metadata } from 'next'
import Image from 'next/image'
import { setRequestLocale } from 'next-intl/server'
import { PageTransition } from '@/components/ui/PageTransition'
import { Link } from '@/i18n/navigation'
import { SITE_URL } from '@/lib/constants'

const media = '/media/creative-ai'
const copy = {
  en: {
    title: 'Creative AI product engineering',
    intro:
      'I direct and review AI-assisted media. I use my software and QA experience to turn what I see or hear into a specific revision, then compare the results.',
    hire: 'Hiring profile',
    film: {
      kind: '3D art direction',
      title: 'YOZORA Living Alley',
      body: 'I wanted a rainy neon alley to feel like a place to stop for ramen. I chose the shop as the focal point and prioritized the details a diner would notice up close. The AI-assisted Blender workflow built the scene procedurally. The camera moves from the orange storefront and cyan vending machine to the counter, then settles on a single bowl.',
      caption: 'Silent excerpt · 12 seconds from the 22-second scene',
      credit: 'Sihyeong Lee · Creative direction and visual QA. AI-assisted procedural Blender production.',
      video:
        'YOZORA Living Alley. Rain reflects the neon storefront. The camera cuts to the counter and a bowl of ramen.',
    },
    load: {
      kind: 'Short-form video',
      title: 'How many blocks until it fails?',
      body: 'For LoadPath episode 662, I wanted viewers to make a prediction and see the answer for themselves. I switched from narrated AI video to a simulated tower with a live block count. An AI-assisted Blender workflow rendered the calculation as changing stress colors.',
      result:
        'In this run, block eight broke a leg and block nine brought the tower down. The published short shows that sequence in eleven seconds.',
      alt: 'Vertical frame from LoadPath showing the tilted tower, a failed red leg and a caption identifying blocks eight and nine.',
      watch: 'Watch the published short',
      project: 'TIL Shorts project',
    },
    music: {
      kind: 'Music evaluation',
      title: 'When a high phrase drops an octave',
      body: 'Listening back to a YuE2 experiment, I marked 1:44.5–2:01.7. The high part suddenly sounded like low piano. Re-transcription showed an alternation between B5 and B4. I picked that passage for a targeted score revision.',
      result:
        'With AI assistance, 11 note entries were moved up an octave and a new take was measured. Earlier renders had 9–26% low notes in that passage. One revised render measured 0%. That result flagged the take for another listen.',
      studio: 'Explore the generation studio',
      decision:
        'In a separate Studio comparison, I kept the take I preferred overall, even though another version had clearer lyrics. The review record preserves both judgments.',
      alt: 'Full-size Studio screenshot. Two versions of No Map Home share a playhead at 36 seconds.',
      caption: 'Studio screen · Two No Map Home takes at the same playback position. The waveforms are illustrative.',
      project: 'Studios project',
    },
    dream: {
      kind: 'Generative video · In review',
      title: 'Getting the camera onto the ride',
      body: 'I wanted a flight to feel as if the viewer were in the saddle. Changing camera wording with the same source image, seed and model still failed to produce convincing flight. Adding a 3D motion guide improved the travel, but the camera stayed beside the rider.',
      result:
        'I selected a five-second candidate after the source image and motion guide both supported the rider’s point of view. Several inputs changed between attempts. The 30-second clean and Hi8 cuts remain in review.',
    },
  },
  ko: {
    title: 'Creative AI 제품 엔지니어링',
    intro:
      'AI를 활용해 영상과 음악을 만들고, 창작 방향과 품질을 직접 판단합니다. 개발과 QA 경험을 살려 눈과 귀에 걸리는 지점을 구체적인 수정안으로 옮기고 결과를 비교합니다.',
    hire: '채용 프로필',
    film: {
      kind: '3D 아트 디렉션',
      title: 'YOZORA Living Alley',
      body: '비 오는 네온 골목에서 라멘 한 그릇 먹고 가고 싶다는 느낌을 주고 싶었습니다. 그래서 가게를 장면의 중심에 두고, 손님이 자리에 앉았을 때 보이는 디테일을 우선했습니다. AI의 도움을 받아 Blender에서 장면을 절차적으로 구성했습니다. 카메라는 주황빛 가게와 청록빛 자판기를 함께 보여 준 뒤 카운터로 다가가 라멘 한 그릇에 멈춥니다.',
      caption: '무음 발췌본 · 전체 22초 중 12초',
      credit: '이시형 · 창작 방향 설정 및 시각 품질 검토. AI 보조 Blender 절차적 제작.',
      video: 'YOZORA Living Alley. 빗물에 네온 가게 조명이 비칩니다. 화면이 카운터와 라멘 한 그릇으로 이어집니다.',
    },
    load: {
      kind: '숏폼 영상',
      title: '블록 몇 개를 올리면 무너질까?',
      body: 'LoadPath 662화에서는 시청자가 먼저 답을 예상하고 직접 확인할 수 있게 하고 싶었습니다. 내레이션이 들어간 AI 영상에서 블록 수가 화면에 표시되는 탑 시뮬레이션으로 바꿨습니다. AI의 도움을 받은 Blender 렌더에서는 구조 계산에 따라 부재의 색이 달라집니다.',
      result:
        '이번 실험에서는 여덟 번째 블록에서 다리 하나가 부러졌고, 아홉 번째 블록에서 탑이 무너졌습니다. 공개한 11초 영상에서 그 순서를 볼 수 있습니다.',
      alt: '기울어진 탑과 붉게 표시된 다리. 블록 여덟 개에서 다리가 부러지고 아홉 개에서 무너졌다는 자막이 있는 세로 영상 프레임.',
      watch: '공개 영상 보기',
      project: 'TIL Shorts 프로젝트',
    },
    music: {
      kind: '음악 품질 평가',
      title: '고음 구절이 한 옥타브 내려갔을 때',
      body: 'YuE2로 생성한 음악을 듣다가 1분 44.5초부터 2분 1.7초까지를 표시했습니다. 고음 파트가 갑자기 낮은 피아노처럼 들렸습니다. 음원을 다시 채보해 보니 B5와 한 옥타브 낮은 B4가 번갈아 나왔습니다. 이 구절을 골라 악보 수정을 진행했습니다.',
      result:
        'AI의 도움을 받아 악보의 음표 11개를 한 옥타브 올리고 새로 생성한 음원을 측정했습니다. 앞서 만든 음원에서는 그 구절의 저음 비율이 9~26%였고, 수정 후 한 음원에서는 0%였습니다. 이 결과를 바탕으로 다시 들어 볼 후보를 좁혔습니다.',
      studio: '생성 스튜디오 보기',
      decision:
        '별도의 Studio 비교 청취에서는 다른 버전의 가사가 더 또렷했지만, 전체적으로 더 마음에 든 테이크를 선택했습니다. 선택한 이유와 다른 버전의 장점을 모두 검토 기록에 남겼습니다.',
      alt: 'Studio 원본 크기 화면. No Map Home 두 테이크를 36초 지점에서 비교하는 모습.',
      caption: 'Studio 실제 화면 · No Map Home 두 테이크를 같은 재생 위치에서 비교합니다. 파형은 설명용 그래픽입니다.',
      project: 'Studios 프로젝트',
    },
    dream: {
      kind: '생성형 영상 · 검토 중',
      title: '카메라를 탑승자의 눈높이로',
      body: '관객이 직접 올라타 날아가는 느낌을 주고 싶었습니다. 같은 이미지·시드·모델에서 카메라 지시 문구를 바꿔도 비행감이 살아나지 않았습니다. 3D 모션 가이드를 넣자 앞으로 나아가는 움직임은 나아졌지만, 카메라는 여전히 탑승자 옆에 있었습니다.',
      result:
        '입력 이미지와 모션 가이드를 모두 탑승자 시점에 맞춘 뒤 5초 분량의 후보를 골랐습니다. 이 과정에서는 여러 입력 조건이 함께 달라졌습니다. 30초 클린 버전과 Hi8 버전은 검토 중입니다.',
    },
  },
} as const

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const ko = locale === 'ko'
  const t = ko ? copy.ko : copy.en
  const base = `${SITE_URL}/creative-ai`
  const en = `${SITE_URL}/en/creative-ai`
  const url = ko ? base : en
  const poster = { url: SITE_URL + media + '/yozora-alley.jpg', width: 1280, height: 720, alt: t.film.title }
  return {
    title: t.title,
    description: t.intro,
    alternates: { canonical: url, languages: { ko: base, en, 'x-default': base } },
    openGraph: {
      title: t.title,
      description: t.intro,
      url,
      type: 'website',
      locale: ko ? 'ko_KR' : 'en_US',
      alternateLocale: ko ? 'en_US' : 'ko_KR',
      images: [poster],
    },
    twitter: { card: 'summary_large_image', title: t.title, description: t.intro, images: [poster] },
  }
}

const label = 'ledger-mono text-xs tracking-wide text-[var(--accent-text)]'
const title = 'ledger-display mt-2 text-2xl font-bold tracking-tight sm:text-3xl'
const body = 'mt-4 max-w-prose text-base leading-relaxed text-[var(--text-secondary)]'
const link =
  'inline-flex min-h-11 items-center text-sm font-semibold text-[var(--accent-text)] underline decoration-1 underline-offset-4 hover:decoration-2'
const section = 'mt-12 border-t border-[var(--border-default)] pt-8 sm:mt-16 sm:pt-10'

export default async function CreativeAIPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = locale === 'ko' ? copy.ko : copy.en
  return (
    <PageTransition>
      <div className="mx-auto max-w-4xl">
        <header className="pb-7 sm:pb-9">
          <Link href="/hire" className={link}>
            ← {t.hire}
          </Link>
          <h1 className="ledger-display mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            {t.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--text-secondary)]">{t.intro}</p>
        </header>

        <section aria-labelledby="yozora">
          <figure>
            <video
              aria-label={t.film.video}
              className="aspect-video w-full rounded-lg bg-black"
              width="1280"
              height="720"
              controls
              playsInline
              muted
              preload="none"
              poster={media + '/yozora-alley.jpg'}
              src={media + '/yozora-alley.mp4'}
            />
            <figcaption className="ledger-mono mt-2 text-xs text-[var(--text-secondary)]">{t.film.caption}</figcaption>
          </figure>
          <div className="mt-5 grid gap-x-8 sm:grid-cols-[0.75fr_1.25fr]">
            <div>
              <p className={label}>{t.film.kind}</p>
              <h2 id="yozora" className={title}>
                {t.film.title}
              </h2>
            </div>
            <div>
              <p className="mt-3 leading-relaxed text-[var(--text-secondary)] sm:mt-0">{t.film.body}</p>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">{t.film.credit}</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="loadpath" className={section}>
          <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] sm:items-center sm:gap-12">
            <div>
              <p className={label}>LoadPath · {t.load.kind}</p>
              <h2 id="loadpath" className={title}>
                {t.load.title}
              </h2>
              <p className={body}>{t.load.body}</p>
              <p className={body}>{t.load.result}</p>
              <div className="mt-4 flex flex-wrap gap-x-6">
                <a href="https://www.youtube.com/watch?v=yPFE1uOjAoU" className={link}>
                  {t.load.watch} ↗
                </a>
                <Link href="/projects/til-shorts" className={link}>
                  {t.load.project} →
                </Link>
              </div>
            </div>
            <Image
              src={media + '/loadpath-tower.jpg'}
              width={540}
              height={960}
              alt={t.load.alt}
              sizes="224px"
              className="mx-auto h-auto w-full max-w-56 rounded-md"
            />
          </div>
        </section>

        <section aria-labelledby="music" className={section}>
          <p className={label}>YuE2 / Music Studio · {t.music.kind}</p>
          <h2 id="music" className={title}>
            {t.music.title}
          </h2>
          <p className={body}>{t.music.body}</p>
          <p className={body}>{t.music.result}</p>
          <figure className="mt-6">
            <a href={media + '/music-comparison.png'} className="block">
              <Image
                src={media + '/music-comparison.png'}
                width={1192}
                height={428}
                alt={t.music.alt}
                sizes="(min-width: 960px) 896px, 100vw"
                className="h-auto w-full rounded-lg border border-[var(--border-default)]"
              />
            </a>
            <figcaption className="ledger-mono mt-2 text-xs text-[var(--text-secondary)]">{t.music.caption}</figcaption>
          </figure>
          <p className={body}>{t.music.decision}</p>
          <div className="mt-3 flex flex-wrap gap-x-6">
            <Link href="/projects/studios" className={link}>
              {t.music.project} →
            </Link>
            <Link href="/studio" className={link}>
              {t.music.studio} →
            </Link>
          </div>
        </section>

        <section aria-labelledby="dream" className={section}>
          <p className={label}>FoundNowhere / Dream · {t.dream.kind}</p>
          <h2 id="dream" className={title}>
            {t.dream.title}
          </h2>
          <p className={body}>{t.dream.body}</p>
          <p className={body}>{t.dream.result}</p>
        </section>
        <Link href="/hire" className={`mt-8 ${link}`}>
          ← {t.hire}
        </Link>
      </div>
    </PageTransition>
  )
}
