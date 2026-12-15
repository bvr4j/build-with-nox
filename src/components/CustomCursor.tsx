import { useEffect, useRef, useState } from 'react';

type CursorMode = 'idle' | 'text' | 'interactive';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])';

const TEXT_SELECTOR =
  'h1, h2, h3, h4, h5, h6, p, span, strong, em, li, label, blockquote, pre';

function isOverTextNode(clientX: number, clientY: number): boolean {
  const doc = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
    caretPositionFromPoint?: (
      x: number,
      y: number,
    ) => { offsetNode: Node; offset: number } | null;
  };

  try {
    if (typeof doc.caretPositionFromPoint === 'function') {
      const pos = doc.caretPositionFromPoint(clientX, clientY);
      if (
        pos &&
        pos.offsetNode.nodeType === Node.TEXT_NODE &&
        Boolean(pos.offsetNode.textContent?.trim())
      ) {
        const range = document.createRange();
        range.selectNodeContents(pos.offsetNode);
        const rect = range.getBoundingClientRect();
        if (
          clientX >= rect.left - 4 &&
          clientX <= rect.right + 4 &&
          clientY >= rect.top - 4 &&
          clientY <= rect.bottom + 4
        ) {
          return true;
        }
      }
    } else if (typeof doc.caretRangeFromPoint === 'function') {
      const range = doc.caretRangeFromPoint(clientX, clientY);
      if (
        range &&
        range.startContainer.nodeType === Node.TEXT_NODE &&
        Boolean(range.startContainer.textContent?.trim())
      ) {
        const textRange = document.createRange();
        textRange.selectNodeContents(range.startContainer);
        const rect = textRange.getBoundingClientRect();
        if (
          clientX >= rect.left - 4 &&
          clientX <= rect.right + 4 &&
          clientY >= rect.top - 4 &&
          clientY <= rect.bottom + 4
        ) {
          return true;
        }
      }
    }
  } catch {
    // Fallback cleanly to element selector check
  }
  return false;
}

function detectCursorMode(clientX: number, clientY: number): CursorMode {
  const el = document.elementFromPoint(clientX, clientY);
  if (!el) return 'idle';

  if (el.closest(INTERACTIVE_SELECTOR)) {
    return 'interactive';
  }

  const textEl = el.closest(TEXT_SELECTOR);
  if (textEl && Boolean(textEl.textContent?.trim())) {
    return 'text';
  }

  if (isOverTextNode(clientX, clientY)) {
    return 'text';
  }

  return 'idle';
}

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const coarsePointerMq = window.matchMedia('(pointer: coarse)');
    const updateEnabled = () =>
      setEnabled(finePointerMq.matches && !coarsePointerMq.matches);
    updateEnabled();

    finePointerMq.addEventListener('change', updateEnabled);
    coarsePointerMq.addEventListener('change', updateEnabled);
    return () => {
      finePointerMq.removeEventListener('change', updateEnabled);
      coarsePointerMq.removeEventListener('change', updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('nox-custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('nox-custom-cursor-active');

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let visible = false;
    let mode: CursorMode = 'idle';
    let pressed = false;
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let dotX = -100;
    let dotY = -100;
    let ringScale = 1;
    let dotScale = 1;
    let cursorOpacity = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const updateModeAtCursor = (clientX: number, clientY: number) => {
      mode = detectCursorMode(clientX, clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        ringX = targetX;
        ringY = targetY;
        dotX = targetX;
        dotY = targetY;
        visible = true;
      }
      updateModeAtCursor(e.clientX, e.clientY);
    };

    const onScroll = () => {
      if (visible) {
        updateModeAtCursor(targetX, targetY);
      }
    };

    const onPointerDown = () => {
      pressed = true;
    };

    const onPointerUp = () => {
      pressed = false;
    };

    const onMouseLeave = () => {
      visible = false;
      pressed = false;
      mode = 'idle';
    };

    const onWindowBlur = () => {
      visible = false;
      pressed = false;
      mode = 'idle';
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const ringEl = ringRef.current;
      const dotEl = dotRef.current;

      if (ringEl && dotEl) {
        // Hide cleanly over white text (opacity: 0, scale: 0.6);
        // Scale up subtly (1.15x) on interactive links/buttons;
        // Rest as USTA-style 44px translucent glass circle + 6px solid white center dot over canvas.
        const isHiddenOnText = mode === 'text';
        const targetOpacity = visible && !isHiddenOnText ? 1 : 0;

        const targetRingScale = isHiddenOnText
          ? 0.6
          : mode === 'interactive'
            ? pressed
              ? 1.02
              : 1.15
            : pressed
              ? 0.9
              : 1.0;

        const targetDotScale = isHiddenOnText
          ? 0.6
          : pressed
            ? 0.8
            : mode === 'interactive'
              ? 1.05
              : 1.0;

        if (prefersReducedMotion) {
          ringX = targetX;
          ringY = targetY;
          dotX = targetX;
          dotY = targetY;
          ringScale = targetRingScale;
          dotScale = targetDotScale;
          cursorOpacity = targetOpacity;
        } else {
          const ringPosAlpha = 1 - Math.exp(-15.5 * dt);
          const dotPosAlpha = 1 - Math.exp(-32.0 * dt);
          const stateAlpha = 1 - Math.exp(-14.5 * dt);

          ringX += (targetX - ringX) * ringPosAlpha;
          ringY += (targetY - ringY) * ringPosAlpha;
          dotX += (targetX - dotX) * dotPosAlpha;
          dotY += (targetY - dotY) * dotPosAlpha;

          ringScale += (targetRingScale - ringScale) * stateAlpha;
          dotScale += (targetDotScale - dotScale) * stateAlpha;
          cursorOpacity += (targetOpacity - cursorOpacity) * stateAlpha;
        }

        if (mode === 'interactive') {
          ringEl.style.backgroundColor = 'rgba(255, 255, 255, 0.16)';
          ringEl.style.borderColor = 'rgba(255, 183, 3, 0.45)';
        } else {
          ringEl.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
          ringEl.style.borderColor = 'rgba(255, 255, 255, 0.16)';
        }

        const opacityStr = cursorOpacity.toFixed(3);
        ringEl.style.opacity = opacityStr;
        ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate3d(-50%, -50%, 0) scale(${ringScale.toFixed(3)})`;

        dotEl.style.opacity = opacityStr;
        dotEl.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate3d(-50%, -50%, 0) scale(${dotScale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('blur', onWindowBlur);

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('nox-custom-cursor-active');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* USTA-Style 44px Translucent Circle (scales to 1.15x on buttons/links, hides smoothly over text) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-[44px] w-[44px] rounded-full will-change-transform"
        style={{
          opacity: 0,
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          backdropFilter: 'blur(2px)',
          WebkitBackdropFilter: 'blur(2px)',
        }}
      />

      {/* Crisp 6px Solid White Center Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-[6px] w-[6px] rounded-full bg-white will-change-transform"
        style={{
          opacity: 0,
        }}
      />
    </>
  );
}
