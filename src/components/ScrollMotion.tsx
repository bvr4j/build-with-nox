import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return desktop;
}

interface ParallaxLayerProps {
  children: ReactNode;
  className?: string;
  /** Vertical pixel range [startY, endY] as element travels through viewport */
  yRange?: [number, number];
  /** Subtle horizontal pixel range [startX, endX] applied on desktop only (zero mobile overflow) */
  xRange?: [number, number];
  /** Optional subtle rotation range in degrees on desktop */
  rotateRange?: [number, number];
}

/**
 * Continuous scroll-driven parallax wrapper using damped spring interpolation.
 * Moves smoothly throughout the entire scroll rather than freezing after entry.
 */
export function ParallaxLayer({
  children,
  className = '',
  yRange = [24, -24],
  xRange = [0, 0],
  rotateRange = [0, 0],
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const isDesktop = useIsDesktop();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.45,
  });

  const yMult = reduced ? 0 : isDesktop ? 1 : 0.35;
  const xMult = reduced || !isDesktop ? 0 : 1;

  const y = useTransform(smoothProgress, [0, 1], [yRange[0] * yMult, yRange[1] * yMult]);
  const x = useTransform(smoothProgress, [0, 1], [xRange[0] * xMult, xRange[1] * xMult]);
  const rotate = useTransform(
    smoothProgress,
    [0, 1],
    [rotateRange[0] * xMult, rotateRange[1] * xMult],
  );

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, x, rotate }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface ClipRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/**
 * Early-trigger editorial reveal (threshold: 0.05, rootMargin: "0px 0px 160px 0px").
 * Triggers crisply (420ms ease-out) as soon as a section approaches from the bottom,
 * and falls back immediately to opacity: 1 on anchor jumps, hash navigation, or already-passed scroll.
 */
export function ClipReveal({
  children,
  className = '',
  delay = 0,
  immediate = false,
}: ClipRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => Boolean(immediate || reduced));

  useEffect(() => {
    if (reduced || immediate) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const revealIfInOrAboveZone = () => {
      const rect = el.getBoundingClientRect();
      // Reveal immediately if element is within 160px below viewport OR already scrolled past
      if (rect.top <= window.innerHeight + 160) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (revealIfInOrAboveZone()) return;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 160) {
              setVisible(true);
              observer?.disconnect();
              break;
            }
          }
        },
        {
          threshold: 0.05,
          rootMargin: '0px 0px 160px 0px',
        },
      );
      observer.observe(el);
    } else {
      setVisible(true);
    }

    // Immediate opacity: 1 fallback when jumping via anchor links, menu links, or hash scroll
    const onAnchorJump = () => {
      setVisible(true);
      observer?.disconnect();
    };
    const onScrollCheck = () => {
      if (revealIfInOrAboveZone()) {
        observer?.disconnect();
        window.removeEventListener('scroll', onScrollCheck);
      }
    };

    window.addEventListener('hashchange', onAnchorJump);
    window.addEventListener('nox:anchor-jump', onAnchorJump);
    window.addEventListener('scroll', onScrollCheck, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('hashchange', onAnchorJump);
      window.removeEventListener('nox:anchor-jump', onAnchorJump);
      window.removeEventListener('scroll', onScrollCheck);
    };
  }, [immediate, reduced]);

  const cappedDelay = Math.min(delay, 0.14);

  return (
    <div
      ref={ref}
      className={className}
      style={
        reduced
          ? undefined
          : {
              opacity: visible ? 1 : 0,
              transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
              clipPath: visible ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 14% 0%)',
              transitionProperty: 'opacity, transform, clip-path',
              transitionDuration: '440ms',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
              transitionDelay: visible ? `${Math.round(cappedDelay * 1000)}ms` : '0ms',
            }
      }
    >
      {children}
    </div>
  );
}

interface KineticMarqueeProps {
  items: string[];
  ariaLabel?: string;
  className?: string;
}

/**
 * Velocity-reactive continuous horizontal marquee:
 * Glides smoothly at idle and accelerates / shifts direction with scroll momentum.
 */
export function KineticMarquee({
  items,
  ariaLabel = 'Area of expertise',
  className = '',
}: KineticMarqueeProps) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 42,
    stiffness: 260,
  });

  const baseX = useMotionValue(0);
  const directionRef = useRef(-1);

  useAnimationFrame((_time, delta) => {
    if (reduced) return;
    const dt = Math.min(0.05, delta / 1000);
    const vel = smoothVelocity.get();

    if (vel > 40) directionRef.current = -1;
    else if (vel < -40) directionRef.current = 1;

    const velBoost = Math.min(3.8, Math.abs(vel) / 420);
    const moveBy = directionRef.current * (1.85 + velBoost * 3.2) * dt;

    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    baseX.set(next);
  });

  const xPercent = useTransform(baseX, (v) => `${v}%`);

  return (
    <div
      aria-label={ariaLabel}
      className={`w-full overflow-hidden border-y border-white/[0.06] bg-transparent py-6 sm:py-8 ${className}`}
    >
      <motion.div
        ref={trackRef}
        style={{ x: reduced ? '0%' : xPercent }}
        className="flex w-max will-change-transform"
      >
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex items-center shrink-0"
          >
            {items.map((text, i) => (
              <div
                key={`${dup}-${i}`}
                className="flex items-center shrink-0 pr-8 sm:pr-14"
              >
                <span
                  className={`font-[family-name:var(--font-display)] tracking-[-0.02em] text-4xl sm:text-6xl lg:text-[4.6rem] leading-[1.22] whitespace-nowrap ${
                    i % 2 === 0
                      ? 'font-medium text-white'
                      : 'italic font-light nox-text-stroke'
                  }`}
                >
                  {text}
                </span>
                <span className="ml-8 sm:ml-14 text-xl sm:text-3xl text-[#FFB703]">
                  •
                </span>
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
