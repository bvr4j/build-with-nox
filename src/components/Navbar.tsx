import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SITE_CONFIG, TRANSLATIONS, type Language } from '../config/siteConfig';

interface NavbarProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  onOpenBrief: () => void;
}

const SECTION_IDS = [
  'hero',
  'agency',
  'solutions',
  'expertise',
  'founder',
  'contact',
] as const;

export function Navbar({ lang, onLangChange, onOpenBrief }: NavbarProps) {
  const copy = TRANSLATIONS[lang].nav;

  const [scrolledHeader, setScrolledHeader] = useState(false);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>('#hero');

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const navLockUntilRef = useRef<number>(0);

  const menuVisible = pinnedOpen || hoverOpen;

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  // Passive scroll tracking ONLY for subtle header backdrop & active section indicator (never auto-opens menu)
  useEffect(() => {
    let rafId = 0;

    const evaluateScroll = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      setScrolledHeader(y > 24);

      if (performance.now() < navLockUntilRef.current) return;

      const probeY = window.innerHeight * 0.36;
      let current = '#hero';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = `#${id}`;
        }
      }
      setActiveHref(current);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(evaluateScroll);
      }
    };

    evaluateScroll();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  // Close cleanly on Escape or clicking outside the menu container
  useEffect(() => {
    if (!menuVisible) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearCloseTimer();
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && !menuContainerRef.current?.contains(target)) {
        clearCloseTimer();
        setPinnedOpen(false);
        setHoverOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuVisible]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  const isFineHoverDevice = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleMenuMouseEnter = () => {
    if (!isFineHoverDevice()) return;
    clearCloseTimer();
    if (!hoverOpen) {
      hoverOpenedAtRef.current = performance.now();
    }
    setHoverOpen(true);
  };

  const handleMenuMouseLeave = () => {
    if (!isFineHoverDevice()) return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHoverOpen(false);
    }, 150);
  };

  const handleMenuWheel = () => {
    if (!isFineHoverDevice()) return;
    // Open smoothly when scrolling (wheel) while the cursor is hovering over the menu trigger/panel
    clearCloseTimer();
    if (!hoverOpen) {
      hoverOpenedAtRef.current = performance.now();
    }
    setHoverOpen(true);
  };

  const handleToggleClick = () => {
    clearCloseTimer();
    if (pinnedOpen) {
      setPinnedOpen(false);
      setHoverOpen(false);
      return;
    }

    // If hover just opened the menu right before clicking the button, pin it open instead of immediately dismissing it
    const elapsedSinceHover = performance.now() - hoverOpenedAtRef.current;
    if (hoverOpen && elapsedSinceHover > 420) {
      setHoverOpen(false);
      setPinnedOpen(false);
    } else {
      setPinnedOpen(true);
      setHoverOpen(true);
    }
  };

  const handleAnchorClick = (href: string) => {
    clearCloseTimer();
    setPinnedOpen(false);
    setHoverOpen(false);
    setActiveHref(href);
    navLockUntilRef.current = performance.now() + 760;
    window.dispatchEvent(new Event('nox:anchor-jump'));

    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolledHeader
          ? 'bg-[#050507]/88 border-b border-white/[0.06]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 md:h-20 max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        {/* Top-left Editorial Brand Wordmark (Always Untranslated BUILD WITH NOX + BVR4J) */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleAnchorClick('#hero');
          }}
          className="group flex items-baseline gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB703] rounded-sm"
        >
          <span className="font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold tracking-[0.02em] text-white transition-colors group-hover:text-[#FFB703]">
            BUILD WITH <em className="italic font-normal">NOX</em>
          </span>
          <span className="hidden sm:inline text-xs text-slate-400">
            {copy.byPrefix}
            {SITE_CONFIG.founder.handle}
            {copy.bySuffix}
          </span>
        </a>

        {/* Top-right Borderless Actions: Let's talk, Eng / Hin, Menu */}
        <div className="flex items-center gap-3 sm:gap-7 shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorClick('#contact');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-slate-200 hover:text-[#FFB703] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB703] rounded-sm"
          >
            <span>{copy.letsTalk}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FFB703]" />
          </a>

          {/* Clean Eng / Hin Language Switcher */}
          <div
            role="group"
            aria-label={copy.languageGroupAria}
            className="flex items-center gap-1 text-xs shrink-0"
          >
            <button
              type="button"
              onClick={() => onLangChange('en')}
              aria-pressed={lang === 'en'}
              className={`inline-flex items-center min-h-[44px] px-1.5 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'text-[#FFB703] underline underline-offset-4 decoration-[#FFB703]/80'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Eng
            </button>
            <span aria-hidden="true" className="text-slate-700 select-none">
              /
            </span>
            <button
              type="button"
              onClick={() => onLangChange('hi')}
              aria-pressed={lang === 'hi'}
              className={`inline-flex items-center min-h-[44px] px-1.5 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'hi'
                  ? 'text-[#FFB703] underline underline-offset-4 decoration-[#FFB703]/80'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Hin
            </button>
          </div>

          {/* Menu Trigger + Anchored USTA-Style Animated Panel (Opens ONLY on Click, Hover, or Wheel Over Menu) */}
          <div
            ref={menuContainerRef}
            onMouseEnter={handleMenuMouseEnter}
            onMouseLeave={handleMenuMouseLeave}
            onWheel={handleMenuWheel}
            className="relative shrink-0"
          >
            <button
              type="button"
              onClick={handleToggleClick}
              aria-expanded={menuVisible}
              aria-controls="nox-floating-menu"
              aria-label={menuVisible ? copy.closeMenuAria : copy.openMenuAria}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] sm:min-w-0 px-1.5 py-2 text-sm font-medium text-slate-200 hover:text-[#FFB703] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB703]"
            >
              <span className="hidden sm:inline">
                {menuVisible ? copy.close : copy.menu}
              </span>
              {menuVisible ? (
                <X className="w-4 h-4 text-[#FFB703]" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>

            {/* Anchored Floating Top-Right Panel with Seamless Hover Bridge (pt-3) */}
            <aside
              id="nox-floating-menu"
              aria-label={copy.panelTitle}
              aria-hidden={!menuVisible}
              className={`absolute top-full right-0 pt-3 z-50 w-[min(248px,calc(100vw-2.5rem))] sm:w-[252px] origin-top-right transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform] ${
                menuVisible
                  ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
                  : 'opacity-0 -translate-y-2.5 scale-[0.96] pointer-events-none'
              }`}
            >
              <div className="bg-[#08080C]/95 border border-white/[0.09] shadow-[0_20px_54px_rgba(0,0,0,0.72)] px-5 py-4">
                <div className="flex items-center justify-between pb-3 mb-2 border-b border-white/[0.07]">
                  <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-slate-500">
                    {copy.panelTitle}
                  </span>
                  <span className="text-[11px] font-medium text-[#FFB703]/80">
                    {SITE_CONFIG.founder.handle}
                  </span>
                </div>

                <nav className="flex flex-col">
                  {copy.items.map((item) => {
                    const isActive = activeHref === item.href;
                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        tabIndex={menuVisible ? 0 : -1}
                        onClick={(e) => {
                          e.preventDefault();
                          handleAnchorClick(item.href);
                        }}
                        className="group flex items-center justify-between min-h-[44px] py-2 border-b border-white/[0.05] last:border-b-0 transition-colors"
                      >
                        <span className="flex items-baseline gap-3">
                          <span
                            className={`font-[family-name:var(--font-display)] italic text-xs tabular-nums transition-colors duration-200 ${
                              isActive
                                ? 'text-[#FFB703]'
                                : 'text-slate-600 group-hover:text-[#FFB703]'
                            }`}
                          >
                            {item.index}
                          </span>
                          <span
                            className={`font-[family-name:var(--font-display)] text-[17px] leading-[1.3] transition-all duration-200 ${
                              isActive
                                ? 'text-white font-medium translate-x-1'
                                : 'text-slate-300 font-normal group-hover:text-white group-hover:translate-x-1'
                            }`}
                          >
                            {item.label}
                          </span>
                        </span>

                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                            isActive
                              ? 'bg-[#FFB703] scale-100 opacity-100'
                              : 'bg-[#FFB703]/60 scale-50 opacity-0 group-hover:opacity-100 group-hover:scale-100'
                          }`}
                        />
                      </a>
                    );
                  })}
                </nav>

                <div className="mt-3 pt-3 border-t border-white/[0.07]">
                  <button
                    type="button"
                    tabIndex={menuVisible ? 0 : -1}
                    onClick={() => {
                      clearCloseTimer();
                      setPinnedOpen(false);
                      setHoverOpen(false);
                      onOpenBrief();
                    }}
                    className="group w-full flex items-center justify-between py-1 text-xs font-medium text-slate-300 hover:text-[#FFB703] transition-colors cursor-pointer"
                  >
                    <span>{copy.startBuild}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#FFB703] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </header>
  );
}
