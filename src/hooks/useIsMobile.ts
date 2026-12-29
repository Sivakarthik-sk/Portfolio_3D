import { useEffect, useState } from 'react';

interface DeviceCapabilities {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

export function useIsMobile(): DeviceCapabilities {
  const [caps, setCaps] = useState<DeviceCapabilities>(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, prefersReducedMotion: false };
    }
    return {
      isMobile: window.innerWidth < 768,
      prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setCaps({
        isMobile: mobileQuery.matches,
        prefersReducedMotion: motionQuery.matches,
      });
    };

    update();
    mobileQuery.addEventListener('change', update);
    motionQuery.addEventListener('change', update);

    return () => {
      mobileQuery.removeEventListener('change', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return caps;
}
