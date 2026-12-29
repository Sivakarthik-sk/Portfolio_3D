import { useEffect, useRef } from 'react';
import { useSceneStore } from '../../store/useSceneStore';

interface CustomCursorProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

export function CustomCursor({
  isMobile,
  prefersReducedMotion,
}: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile || prefersReducedMotion) return;

    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      visible = true;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, [role="button"], [data-interactive="true"]'),
      );
      if (isInteractive !== useSceneStore.getState().cursorInteractive) {
        useSceneStore.getState().setCursorInteractive(isInteractive);
      }
    };

    const onLeave = () => {
      visible = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    const loop = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      const state = useSceneStore.getState();
      const active = state.cursorInteractive;
      const isLight = state.theme === 'light';

      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${
          active ? 1.55 : 1
        })`;
        ringRef.current.style.borderColor = active
          ? isLight
            ? 'rgba(2, 132, 199, 0.78)'
            : 'rgba(56, 189, 248, 0.72)'
          : isLight
            ? 'rgba(15, 23, 42, 0.28)'
            : 'rgba(245, 245, 247, 0.28)';
      }

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [isMobile, prefersReducedMotion]);

  if (isMobile || prefersReducedMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border transition-[border-color] duration-200"
        style={{ opacity: 0 }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
