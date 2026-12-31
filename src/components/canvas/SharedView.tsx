import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import tunnel from 'tunnel-rat';

const viewTunnel = tunnel();

const SharedCameraContext = createContext<THREE.PerspectiveCamera | null>(null);

export function useSharedCamera(): THREE.PerspectiveCamera {
  const ctxCam = useContext(SharedCameraContext);
  const rootCam = useThree((s) => s.camera as THREE.PerspectiveCamera);
  return ctxCam ?? rootCam;
}

interface SharedViewContainerProps {
  track: RefObject<HTMLDivElement | null>;
  children: ReactNode;
  fov: number;
  clearColor?: string;
  clearAlpha?: number;
}

const savedViewport = new THREE.Vector4();
const savedScissor = new THREE.Vector4();
const savedClearColor = new THREE.Color();
const tmpClearColor = new THREE.Color();

function SharedViewContainer({
  track,
  children,
  fov,
  clearColor,
  clearAlpha = 1,
}: SharedViewContainerProps) {
  const { gl, size } = useThree();
  const virtualScene = useMemo(() => new THREE.Scene(), []);
  const virtualCamera = useMemo(
    () => new THREE.PerspectiveCamera(fov, 1, 0.1, 100),
    [fov],
  );

  useEffect(() => {
    virtualCamera.position.set(0, 0.35, 3.3);
    virtualCamera.lookAt(0, 0, 0);
  }, [virtualCamera]);

  // Render strictly at priority 2 (after main scene / EffectComposer at priority 1)
  useFrame(() => {
    const el = track.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    if (
      rect.width <= 1 ||
      rect.height <= 1 ||
      rect.bottom <= 0 ||
      rect.top >= size.height ||
      rect.right <= 0 ||
      rect.left >= size.width
    ) {
      return;
    }

    const aspect = rect.width / rect.height;
    if (Math.abs(virtualCamera.aspect - aspect) > 0.001) {
      virtualCamera.aspect = aspect;
      virtualCamera.updateProjectionMatrix();
    }

    const bottom = size.height - rect.bottom;
    const left = rect.left;

    // Save full-canvas WebGL state
    gl.getViewport(savedViewport);
    gl.getScissor(savedScissor);
    gl.getClearColor(savedClearColor);
    const prevClearAlpha = gl.getClearAlpha();
    const prevScissorTest = gl.getScissorTest();
    const prevAutoClear = gl.autoClear;

    gl.autoClear = false;
    gl.setViewport(left, bottom, rect.width, rect.height);
    gl.setScissor(left, bottom, rect.width, rect.height);
    gl.setScissorTest(true);

    if (clearColor) {
      tmpClearColor.set(clearColor);
      gl.setClearColor(tmpClearColor, clearAlpha);
      gl.clear(true, true);
    } else {
      gl.clearDepth();
    }

    gl.render(virtualScene, virtualCamera);

    // Restore full-canvas viewport, scissor & clear state
    gl.setClearColor(savedClearColor, prevClearAlpha);
    gl.setScissorTest(prevScissorTest);
    gl.setScissor(savedScissor);
    gl.setViewport(savedViewport);
    gl.autoClear = prevAutoClear;
  }, 2);

  return createPortal(
    <SharedCameraContext.Provider value={virtualCamera}>
      <primitive object={virtualCamera} />
      {children}
    </SharedCameraContext.Provider>,
    virtualScene,
    { camera: virtualCamera },
  ) as unknown as React.ReactElement;
}

interface SharedViewProps {
  children: ReactNode;
  className?: string;
  fov?: number;
  clearColor?: string;
  clearAlpha?: number;
}

/**
 * Renders a 3D sub-scene inside the single shared WebGL <SceneCanvas> using
 * scissor/viewport portals without creating extra WebGL contexts or hijacking R3F events.
 */
export function SharedView({
  children,
  className = '',
  fov = 38,
  clearColor,
  clearAlpha = 1,
}: SharedViewProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={trackRef} className={className}>
      <viewTunnel.In>
        <SharedViewContainer
          track={trackRef}
          fov={fov}
          clearColor={clearColor}
          clearAlpha={clearAlpha}
        >
          {children}
        </SharedViewContainer>
      </viewTunnel.In>
    </div>
  );
}

export function SharedViewPort() {
  return <viewTunnel.Out />;
}
