import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

interface PreloaderProps {
  ready: boolean;
  onFadeStart?: () => void;
  onComplete: () => void;
}

export function Preloader({ ready, onFadeStart, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  const readyRef = useRef(ready);
  const onFadeStartRef = useRef(onFadeStart);
  const onCompleteRef = useRef(onComplete);
  const startedAtRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    onFadeStartRef.current = onFadeStart;
    onCompleteRef.current = onComplete;
  }, [onFadeStart, onComplete]);

  useEffect(() => {
    if (finishedRef.current) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReduced) {
      finishedRef.current = true;
      setProgress(100);
      setFading(true);
      onFadeStartRef.current?.();
      const t = window.setTimeout(() => onCompleteRef.current(), 180);
      return () => window.clearTimeout(t);
    }

    // Preserve start timestamp across React StrictMode double-mount so loader never restarts
    if (startedAtRef.current === null) {
      startedAtRef.current = performance.now();
    }

    const duration = 2000; // Unhurried ~2.0s smooth count-up from 0% to 100%
    let rafId = 0;
    let holdTimer = 0;
    let doneTimer = 0;

    const step = (now: number) => {
      if (finishedRef.current) return;

      const start = startedAtRef.current ?? now;
      const raw = Math.min(1, (now - start) / duration);
      // Smooth S-curved ease-out pacing
      const eased = 1 - Math.pow(1 - raw, 2.6);
      const isReady = readyRef.current;
      const targetMax = isReady ? 100 : 96;
      const value = Math.max(0, Math.min(targetMax, Math.round(eased * 100)));
      setProgress(value);

      if (raw < 1 || !isReady) {
        rafId = requestAnimationFrame(step);
      } else {
        finishedRef.current = true;
        setProgress(100);
        holdTimer = window.setTimeout(() => {
          setFading(true);
          onFadeStartRef.current?.();
          doneTimer = window.setTimeout(() => {
            onCompleteRef.current();
          }, 520);
        }, 120);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      aria-label={`Loading ${SITE_CONFIG.brand.short} ${progress}%`}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#050507] transition-opacity duration-500 ease-out ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-baseline gap-4 select-none">
        <span className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl font-medium tracking-[-0.02em] text-white">
          {SITE_CONFIG.brand.short}
        </span>
        <span className="font-[family-name:var(--font-display)] italic text-3xl sm:text-4xl font-normal tabular-nums text-[#FFB703]">
          {progress}%
        </span>
      </div>
    </div>
  );
}
