import { useEffect } from 'react';
import { useSceneStore } from '../store/useSceneStore';

/**
 * Tracks normalized pointer [-1, 1] globally across window so the 3D robot
 * tracks smoothly even when hovering DOM cards, links, or text.
 * On mobile/touch devices, also supports gentle touch-drag tilt.
 */
export function useGlobalPointer(isMobile: boolean) {
  useEffect(() => {
    const setPointer = useSceneStore.getState().setPointer;
    const setTouchTilt = useSceneStore.getState().setTouchTilt;

    let touchStartX = 0;
    let touchStartY = 0;
    let touchActive = false;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isMobile) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      setPointer(nx, ny);
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      touchActive = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchActive || e.touches.length === 0) return;
      const dx = (e.touches[0].clientX - touchStartX) / Math.max(window.innerWidth * 0.45, 160);
      const dy = -((e.touches[0].clientY - touchStartY) / Math.max(window.innerHeight * 0.45, 160));
      setTouchTilt(dx, dy);
    };

    const handleTouchEnd = () => {
      touchActive = false;
      setTouchTilt(0, 0);
    };

    const handleWindowBlur = () => {
      setPointer(0, 0);
      setTouchTilt(0, 0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [isMobile]);
}
