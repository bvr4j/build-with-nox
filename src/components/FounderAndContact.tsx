import { useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { SITE_CONFIG, TRANSLATIONS, type Language } from '../config/siteConfig';
import { ClipReveal, ParallaxLayer } from './ScrollMotion';

interface FounderAndContactProps {
  lang: Language;
}

export function FounderAndContact({ lang }: FounderAndContactProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copy = TRANSLATIONS[lang];
  const isHindi = lang === 'hi';

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.links.email);
    } catch {
      const input = document.createElement('input');
      input.value = SITE_CONFIG.links.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const scrollToContact = () => {
    window.dispatchEvent(new Event('nox:anchor-jump'));
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* 6. FOUNDER & BUILDER SPOTLIGHT — Particle Astronaut on Left, Clean Editorial Profile on Right */}
      <section
        id="founder"
        className="relative z-20 min-h-[72vh] sm:min-h-[80vh] flex items-center pt-28 pb-16 sm:py-20 lg:py-28 overflow-x-clip"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
            {/* Left space open for the 3D Particle Astronaut */}
            <div
              className="hidden lg:block lg:col-span-5 min-h-[420px]"
              aria-hidden="true"
            />

            <div className="lg:col-span-7">
              <ParallaxLayer yRange={[34, -30]} xRange={[14, -10]}>
                <ClipReveal>
                  <p
                    className={`font-[family-name:var(--font-display)] text-lg sm:text-xl text-[#FFB703] mb-4 ${
                      isHindi ? 'font-medium' : 'italic'
                    }`}
                  >
                    {copy.founder.eyebrow}
                  </p>
                </ClipReveal>
              </ParallaxLayer>

              <ParallaxLayer yRange={[24, -24]} xRange={[8, -12]}>
                <ClipReveal delay={0.06}>
                  <p
                    className={`font-normal tracking-[-0.015em] text-slate-300 ${
                      isHindi
                        ? 'text-lg sm:text-2xl lg:text-[1.82rem] leading-[1.62]'
                        : 'text-xl sm:text-3xl lg:text-[2.05rem] leading-[1.45]'
                    }`}
                  >
                    {copy.founder.statementPrefix}
                    <strong className="font-[family-name:var(--font-display)] italic font-medium text-[#FFB703]">
                      {SITE_CONFIG.founder.handle}
                    </strong>
                    {copy.founder.statementSuffix}
                  </p>
                </ClipReveal>
              </ParallaxLayer>

              {/* Clean Credentials Summary (Contact Links Live Exclusively in CONTACT US Below) */}
              <ParallaxLayer yRange={[36, -26]} xRange={[-8, 10]}>
                <ClipReveal delay={0.1}>
                  <div className="mt-12 pt-8 border-t border-white/[0.1] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div>
                      <p className="text-xs font-medium tracking-[0.14em] uppercase text-slate-500 mb-1.5">
                        {copy.founder.developerLabel}
                      </p>
                      <h3 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-white">
                        {SITE_CONFIG.founder.handle}
                      </h3>
                      <p className="mt-2 text-sm sm:text-[15px] text-slate-300">
                        {copy.founder.role}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {copy.founder.location} · {copy.founder.turnaround}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={scrollToContact}
                      className="group inline-flex items-center gap-2 self-start sm:self-end min-h-[44px] text-sm font-medium text-slate-200 hover:text-[#FFB703] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="border-b border-white/25 pb-0.5 group-hover:border-[#FFB703] transition-colors">
                        {copy.founder.ctaBelow}
                      </span>
                      <ArrowDown className="w-4 h-4 text-[#FFB703]" />
                    </button>
                  </div>
                </ClipReveal>
              </ParallaxLayer>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CENTERED "CONTACT US" SECTION — Single Source of Contact Info Above Minimal Footer */}
      <section
        id="contact"
        className="relative z-20 pt-16 pb-8 sm:pt-20 sm:pb-10 lg:pt-28 lg:pb-12 border-t border-white/[0.08] overflow-x-clip"
      >
        <div className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-3xl text-center pb-14 sm:pb-16 lg:pb-20">
            <ParallaxLayer yRange={[24, -18]}>
              <ClipReveal>
                <h2
                  className={`font-[family-name:var(--font-display)] font-semibold tracking-[-0.025em] text-white ${
                    isHindi
                      ? 'leading-[1.16] text-[clamp(2.15rem,6vw,4.95rem)] py-1'
                      : 'uppercase leading-[0.94] text-[clamp(2.35rem,6.8vw,5.75rem)]'
                  }`}
                >
                  {copy.contact.headingPrimary}{' '}
                  <em
                    className={`text-[#FFB703] ${
                      isHindi ? 'not-italic font-semibold' : 'italic font-normal'
                    }`}
                  >
                    {copy.contact.headingAccent}
                  </em>
                </h2>
                <p className="mt-4 sm:mt-5 mx-auto max-w-lg text-[15px] sm:text-lg text-slate-300 leading-relaxed">
                  {copy.contact.subtitle}
                </p>
              </ClipReveal>
            </ParallaxLayer>

            {/* Primary Centered Email + One-Click Copy (Email Always Untranslated) */}
            <ParallaxLayer yRange={[18, -14]}>
              <ClipReveal delay={0.06}>
                <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-5">
                  <a
                    href={SITE_CONFIG.links.mailto}
                    className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 min-h-[44px] max-w-full font-[family-name:var(--font-display)] text-xl sm:text-4xl font-medium tracking-[-0.02em] text-white hover:text-[#FFB703] transition-colors break-words"
                  >
                    <Mail className="w-5 h-5 sm:w-7 sm:h-7 text-[#FFB703] shrink-0" />
                    <span>{SITE_CONFIG.links.email}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={copy.contact.copyAria}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      copiedEmail
                        ? 'text-[#38BDF8]'
                        : 'text-slate-400 hover:text-[#FFB703]'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{copy.contact.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span className="border-b border-white/25 pb-0.5 hover:border-[#FFB703]">
                          {copy.contact.copy}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </ClipReveal>
            </ParallaxLayer>

            {/* Centered Social & Direct Channels (Labels Only — No Usernames) */}
            <ClipReveal delay={0.1}>
              <div className="mt-10 sm:mt-12 pt-8 sm:pt-9 border-t border-white/[0.1] flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-9 gap-y-3 sm:gap-y-5">
                <a
                  href={SITE_CONFIG.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 min-h-[44px] text-[15px] sm:text-base font-medium text-white hover:text-[#38BDF8] transition-colors whitespace-nowrap"
                >
                  <Linkedin className="w-4 h-4 text-[#38BDF8]" />
                  <span className="border-b border-white/20 pb-0.5 group-hover:border-[#38BDF8] transition-colors">
                    {copy.contact.channels.linkedin}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-[#38BDF8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={SITE_CONFIG.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 min-h-[44px] text-[15px] sm:text-base font-medium text-white hover:text-[#FFB703] transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4 text-slate-300 group-hover:text-[#FFB703] transition-colors" />
                  <span className="border-b border-white/20 pb-0.5 group-hover:border-[#FFB703] transition-colors">
                    {copy.contact.channels.github}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-[#FFB703] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={SITE_CONFIG.links.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 min-h-[44px] text-[15px] sm:text-base font-medium text-white hover:text-[#38BDF8] transition-colors whitespace-nowrap"
                >
                  <Send className="w-4 h-4 text-[#38BDF8]" />
                  <span className="border-b border-white/20 pb-0.5 group-hover:border-[#38BDF8] transition-colors">
                    {copy.contact.channels.telegram}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-[#38BDF8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={SITE_CONFIG.links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 min-h-[44px] text-[15px] sm:text-base font-medium text-white hover:text-[#FFB703] transition-colors whitespace-nowrap"
                >
                  <Instagram className="w-4 h-4 text-[#FFB703]" />
                  <span className="border-b border-white/20 pb-0.5 group-hover:border-[#FFB703] transition-colors">
                    {copy.contact.channels.instagram}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-[#FFB703] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </ClipReveal>
          </div>

          {/* Strictly Minimal Bottom Footer Strip (Brand & BVR4J Strictly Untranslated) */}
          <footer className="pt-6 border-t border-white/[0.08] flex items-center justify-start text-xs sm:text-[13px] text-slate-400">
            <p>{SITE_CONFIG.brand.copyright}</p>
          </footer>
        </div>
      </section>
    </>
  );
}
