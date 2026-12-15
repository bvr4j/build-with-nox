import { TRANSLATIONS, type Language } from '../config/siteConfig';
import { ClipReveal, KineticMarquee, ParallaxLayer } from './ScrollMotion';

interface AgencySectionsProps {
  lang: Language;
}

export function AgencySections({ lang }: AgencySectionsProps) {
  const copy = TRANSLATIONS[lang];
  const isHindi = lang === 'hi';

  const marqueePhrases = [
    copy.expertise.marqueePhrase,
    copy.expertise.marqueePhrase,
    copy.expertise.marqueePhrase,
    copy.expertise.marqueePhrase,
  ];

  return (
    <>
      {/* 1. HERO SECTION — Ultra-Minimal Editorial Headline & Subcopy Left, 3D Particle Rocket Right */}
      <section
        id="hero"
        className="relative z-20 min-h-[100svh] sm:min-h-screen flex items-start lg:items-center pt-28 pb-44 sm:pt-32 sm:pb-48 lg:pt-28 lg:pb-20 overflow-x-clip"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
            <div className="lg:col-span-7 max-w-2xl">
              <ParallaxLayer yRange={[0, -78]} xRange={[0, -20]}>
                <h1
                  className={`font-[family-name:var(--font-display)] font-semibold text-white tracking-[-0.025em] ${
                    isHindi
                      ? 'leading-[1.16] text-[clamp(2.15rem,6.8vw,6.1rem)]'
                      : 'leading-[0.95] text-[clamp(2.55rem,9.2vw,7.4rem)]'
                  }`}
                >
                  <ClipReveal immediate delay={0.08}>
                    <span className="block py-0.5">{copy.hero.headlineTop}</span>
                  </ClipReveal>
                  <ClipReveal immediate delay={0.18}>
                    <span
                      className={`block py-0.5 text-[#F8FAFC] ${
                        isHindi ? 'font-medium' : 'italic font-normal'
                      }`}
                    >
                      {copy.hero.headlineBottom}
                      <span className="text-[#FFB703]">.</span>
                    </span>
                  </ClipReveal>
                </h1>
              </ParallaxLayer>

              <ParallaxLayer yRange={[0, -34]} xRange={[0, 14]}>
                <ClipReveal immediate delay={0.26}>
                  <p className="mt-6 sm:mt-8 max-w-xl text-[15px] sm:text-lg lg:text-[19px] leading-[1.72] sm:leading-[1.78] text-slate-400">
                    {copy.hero.subcopyParts.beforeExperience}
                    <strong className="font-semibold text-white">
                      {copy.hero.subcopyParts.experience}
                    </strong>
                    {copy.hero.subcopyParts.between}
                    <strong className="font-semibold text-white">
                      {copy.hero.subcopyParts.design}
                    </strong>
                    {copy.hero.subcopyParts.and}
                    <strong className="font-semibold text-white">
                      {copy.hero.subcopyParts.technology}
                    </strong>
                    {copy.hero.subcopyParts.helping}
                    <strong className="font-semibold text-white">
                      {copy.hero.subcopyParts.future}
                    </strong>
                    {copy.hero.subcopyParts.ending}
                  </p>
                </ClipReveal>
              </ParallaxLayer>
            </div>

            {/* Right column intentionally open to frame the 3D Particle Rocket */}
            <div
              className="hidden lg:block lg:col-span-5 min-h-[420px]"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* 2. CROSS-DISCIPLINARY STATEMENT BAND — Centered with opposing kinetic drift over Nebula Swirl */}
      <section
        id="statement"
        className="relative z-20 min-h-[70vh] sm:min-h-[90vh] flex items-center justify-center py-20 sm:py-28 lg:py-36 overflow-x-clip"
      >
        <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-12 text-center">
          <h2
            className={`font-[family-name:var(--font-display)] font-medium text-white tracking-[-0.02em] [text-wrap:balance] ${
              isHindi
                ? 'leading-[1.34] text-[clamp(1.45rem,3.9vw,3.4rem)]'
                : 'leading-[1.14] text-[clamp(1.55rem,4.4vw,3.95rem)]'
            }`}
          >
            <ParallaxLayer yRange={[36, -36]} xRange={[-26, 26]}>
              <ClipReveal>
                <span className="block py-0.5">{copy.statement.line1}</span>
              </ClipReveal>
            </ParallaxLayer>

            <ParallaxLayer yRange={[24, -24]} xRange={[26, -26]}>
              <ClipReveal delay={0.08}>
                <span className="block py-0.5">
                  {copy.statement.line2Prefix}
                  <em
                    className={`text-[#FFB703] ${
                      isHindi ? 'not-italic font-semibold' : 'italic font-normal'
                    }`}
                  >
                    {copy.statement.line2Accent}
                  </em>
                  {copy.statement.line2Suffix}
                </span>
              </ClipReveal>
            </ParallaxLayer>

            <ParallaxLayer yRange={[44, -44]} xRange={[-18, 18]}>
              <ClipReveal delay={0.16}>
                <span className="block py-0.5">
                  {copy.statement.line3Prefix}
                  <em
                    className={`text-[#38BDF8] ${
                      isHindi ? 'not-italic font-semibold' : 'italic font-normal'
                    }`}
                  >
                    {copy.statement.line3Accent}
                  </em>
                </span>
              </ClipReveal>
            </ParallaxLayer>
          </h2>
        </div>
      </section>

      {/* 3. AGENCY / ABOUT SECTION — Particle Satellite Left, Kinetic Editorial Copy Right */}
      <section
        id="agency"
        className="relative z-20 min-h-[76vh] sm:min-h-[92vh] flex items-center pt-28 pb-18 sm:py-24 lg:py-32 overflow-x-clip"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            {/* Left half open for the 3D Particle Satellite */}
            <div
              className="hidden lg:block lg:col-span-6 min-h-[420px]"
              aria-hidden="true"
            />

            <div className="lg:col-span-6 lg:pl-6">
              <ParallaxLayer yRange={[42, -42]} xRange={[16, -12]}>
                <ClipReveal>
                  <p
                    className={`font-[family-name:var(--font-display)] text-lg sm:text-xl text-[#FFB703] mb-4 ${
                      isHindi ? 'font-medium' : 'italic'
                    }`}
                  >
                    {copy.agency.eyebrow}
                  </p>
                </ClipReveal>
              </ParallaxLayer>

              <ParallaxLayer yRange={[26, -26]} xRange={[12, -16]}>
                <ClipReveal delay={0.08}>
                  <p
                    className={`font-normal tracking-[-0.015em] text-slate-300 ${
                      isHindi
                        ? 'text-lg sm:text-2xl lg:text-[1.85rem] leading-[1.62]'
                        : 'text-xl sm:text-3xl lg:text-[2.15rem] leading-[1.45]'
                    }`}
                  >
                    {copy.agency.bodyBeforeCreativity}
                    <strong
                      className={`font-[family-name:var(--font-display)] font-medium text-white ${
                        isHindi ? '' : 'italic'
                      }`}
                    >
                      {copy.agency.creativity}
                    </strong>
                    {copy.agency.bodyBeforeKey}
                    <strong className="font-semibold text-white">
                      {copy.agency.key}
                    </strong>
                    {copy.agency.bodyAfterKey}
                  </p>
                </ClipReveal>
              </ParallaxLayer>

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-white/[0.1]">
                {copy.agency.pillars.map((pillar, idx) => (
                  <ParallaxLayer
                    key={pillar.title}
                    yRange={idx === 0 ? [34, -22] : [54, -38]}
                  >
                    <ClipReveal delay={0.14 + idx * 0.06}>
                      <p
                        className={`font-[family-name:var(--font-display)] text-base tabular-nums ${
                          pillar.accent === 'cyan'
                            ? 'text-[#38BDF8]'
                            : 'text-[#FFB703]'
                        } ${isHindi ? 'font-medium' : 'italic'}`}
                      >
                        {pillar.title}
                      </p>
                      <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                        {pillar.description}
                      </p>
                    </ClipReveal>
                  </ParallaxLayer>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SOLUTIONS SECTION — Opposing Parallax Editorial Copy as 3D Particle Globe Forms Right */}
      <section
        id="solutions"
        className="relative z-20 min-h-[70vh] sm:min-h-[78vh] flex items-center pt-24 pb-16 sm:py-24 lg:py-28 overflow-x-clip"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            <div className="lg:col-span-7">
              <ParallaxLayer yRange={[44, -44]} xRange={[-16, 14]}>
                <ClipReveal>
                  <p
                    className={`font-[family-name:var(--font-display)] text-lg sm:text-xl text-[#38BDF8] mb-4 ${
                      isHindi ? 'font-medium' : 'italic'
                    }`}
                  >
                    {copy.solutions.eyebrow}
                  </p>
                </ClipReveal>
              </ParallaxLayer>

              <ParallaxLayer yRange={[28, -28]} xRange={[-12, 18]}>
                <ClipReveal delay={0.08}>
                  <p
                    className={`font-normal tracking-[-0.015em] text-slate-300 ${
                      isHindi
                        ? 'text-lg sm:text-2xl lg:text-[1.85rem] leading-[1.62]'
                        : 'text-xl sm:text-3xl lg:text-[2.15rem] leading-[1.45]'
                    }`}
                  >
                    {copy.solutions.bodyBeforeInnovative}
                    <strong
                      className={`font-[family-name:var(--font-display)] font-medium text-white ${
                        isHindi ? '' : 'italic'
                      }`}
                    >
                      {copy.solutions.innovative}
                    </strong>
                    {copy.solutions.bodyBeforeStorefronts}
                    <strong className="font-semibold text-white">
                      {copy.solutions.storefronts}
                    </strong>
                    {copy.solutions.bodyAfterStorefronts}
                  </p>
                </ClipReveal>
              </ParallaxLayer>

              <ParallaxLayer yRange={[38, -24]} xRange={[12, -12]}>
                <ClipReveal delay={0.16}>
                  <div className="mt-8 sm:mt-9 flex flex-wrap items-center gap-x-3.5 sm:gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-400">
                    {copy.solutions.highlights.map((item, idx) => (
                      <span key={item} className="inline-flex items-center gap-3.5 sm:gap-5">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        )}
                        <span className="text-white font-medium">{item}</span>
                      </span>
                    ))}
                  </div>
                </ClipReveal>
              </ParallaxLayer>
            </div>

            {/* Right space reveals the coalescing 3D Particle Globe */}
            <div
              className="hidden lg:block lg:col-span-5 min-h-[340px]"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* 5. VELOCITY-REACTIVE MARQUEE + 4-COLUMN AREA OF EXPERTISE MATRIX */}
      <section
        id="expertise"
        className="relative z-20 py-16 sm:py-20 lg:py-28 overflow-x-clip"
      >
        <KineticMarquee
          items={marqueePhrases}
          ariaLabel={copy.expertise.marqueePhrase}
        />

        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12 pt-12 sm:pt-16 lg:pt-20">
          <ParallaxLayer yRange={[24, -20]}>
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10">
              <p
                className={`font-[family-name:var(--font-display)] text-base sm:text-lg text-slate-300 ${
                  isHindi ? 'font-medium' : 'italic'
                }`}
              >
                {copy.expertise.heading}
              </p>
              <p className="text-xs sm:text-sm text-slate-400">
                {copy.expertise.disciplineLine}
              </p>
            </div>
          </ParallaxLayer>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {copy.expertise.columns.map((col, idx) => {
              const yRanges: [number, number][] = [
                [24, -24],
                [46, -34],
                [28, -28],
                [52, -40],
              ];
              return (
                <ParallaxLayer
                  key={col.category}
                  yRange={yRanges[idx] ?? [28, -28]}
                >
                  <ClipReveal delay={idx * 0.07}>
                    <div
                      className={`pt-6 border-t transition-colors duration-200 ${
                        col.accent === 'gold'
                          ? 'border-[#FFB703]/55 hover:border-[#FFB703]'
                          : 'border-[#38BDF8]/55 hover:border-[#38BDF8]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between mb-6">
                        <h3 className="font-[family-name:var(--font-display)] text-2xl sm:text-[1.75rem] font-medium tracking-[-0.015em] text-white">
                          {col.category}
                        </h3>
                        <span className="font-[family-name:var(--font-display)] italic text-sm tabular-nums text-slate-500">
                          0{idx + 1}
                        </span>
                      </div>

                      <ul className="space-y-3.5">
                        {col.items.map((item) => (
                          <li
                            key={item}
                            className="text-sm sm:text-[15px] leading-relaxed text-slate-300 hover:text-white transition-colors"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </ClipReveal>
                </ParallaxLayer>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
