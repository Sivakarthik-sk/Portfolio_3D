import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useSceneStore } from '../../store/useSceneStore';
import { AmbientGrid } from './AmbientGrid';
import { CameraRig } from './CameraRig';
import { GreetingRobot } from './GreetingRobot';
import { SharedViewPort } from './SharedView';
import { StudioLighting } from './StudioLighting';

interface SceneCanvasProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * On mobile, EffectComposer is disabled; because SharedView registers priority 2,
 * we render the main scene explicitly at priority 1 so GreetingRobot keeps drawing.
 */
function MobileMainRenderer() {
  useFrame(({ gl, scene, camera }) => {
    gl.render(scene, camera);
  }, 1);
  return null;
}

export function SceneCanvas({
  isMobile,
  prefersReducedMotion,
}: SceneCanvasProps) {
  const theme = useSceneStore((s) => s.theme);
  const webglFailed = useSceneStore((s) => s.webglFailed);
  const setCanvasReady = useSceneStore((s) => s.setCanvasReady);
  const setWebglFailed = useSceneStore((s) => s.setWebglFailed);

  const [isVisible, setIsVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  );
  const [eventRoot] = useState<HTMLElement | undefined>(() =>
    typeof document !== 'undefined' ? document.body : undefined,
  );

  useEffect(() => {
    const onVisChange = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, []);

  const isLight = theme === 'light';
  const studioBackdrop = isLight
    ? 'radial-gradient(circle at 50% 42%, rgba(2, 132, 199, 0.08) 0%, rgba(226, 232, 240, 0.35) 50%, rgba(245, 245, 247, 0.92) 100%)'
    : 'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.055) 0%, rgba(12, 14, 20, 0.25) 46%, rgba(5, 6, 8, 0.85) 100%)';

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-10 pointer-events-none transition-all duration-500"
        style={{ background: studioBackdrop }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    >
      {/* Subtle radial studio vignette behind 3D stage */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-500"
        style={{ background: studioBackdrop }}
      />

      <WebGLErrorBoundary onError={() => setWebglFailed(true)}>
        <Canvas
          dpr={[1, 1.5]}
          frameloop={isVisible ? 'always' : 'never'}
          camera={{ position: [0, 0.25, 4.6], fov: 38, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: true,
          }}
          eventSource={eventRoot}
          eventPrefix="client"
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setWebglFailed(true);
            };
            const handleRestored = () => {
              setWebglFailed(false);
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);

            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                setCanvasReady(true);
              });
            });
          }}
        >
          <Suspense fallback={null}>
            <StudioLighting isMobile={isMobile} />
            {isMobile && <MobileMainRenderer />}
            <AmbientGrid
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
            <CameraRig
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
            <GreetingRobot
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
            <SharedViewPort />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
