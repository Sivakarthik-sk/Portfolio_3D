import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';

interface CameraRigProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

interface Keyframe {
  t: number;
  pos: [number, number, number];
}

const CAMERA_KEYFRAMES: Keyframe[] = [
  { t: 0.0, pos: [0, 0.25, 4.6] },
  { t: 0.16, pos: [0, 0.25, 4.6] },
  { t: 0.26, pos: [-0.35, 0.1, 4.9] },
  { t: 0.36, pos: [-0.35, 0.1, 4.9] },
  { t: 0.47, pos: [0, 0.8, 6.2] },
  { t: 0.58, pos: [0.25, 0.0, 5.4] },
  { t: 0.76, pos: [0.25, 0.0, 5.4] },
  { t: 0.83, pos: [-0.2, 0.15, 5.2] },
  { t: 0.9, pos: [-0.2, 0.15, 5.2] },
  { t: 1.0, pos: [0, 0.2, 4.4] },
];

function sampleCameraPos(t: number, out: THREE.Vector3) {
  if (t <= CAMERA_KEYFRAMES[0].t) {
    out.set(...CAMERA_KEYFRAMES[0].pos);
    return;
  }
  const last = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];
  if (t >= last.t) {
    out.set(...last.pos);
    return;
  }
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const a = CAMERA_KEYFRAMES[i];
    const b = CAMERA_KEYFRAMES[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(b.t - a.t, 0.0001);
      const local = (t - a.t) / span;
      // Smoothstep easing between keyframes
      const smooth = local * local * (3 - 2 * local);
      out.set(
        THREE.MathUtils.lerp(a.pos[0], b.pos[0], smooth),
        THREE.MathUtils.lerp(a.pos[1], b.pos[1], smooth),
        THREE.MathUtils.lerp(a.pos[2], b.pos[2], smooth),
      );
      return;
    }
  }
}

export function CameraRig({ isMobile, prefersReducedMotion }: CameraRigProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0.25, 4.6));
  const lookTarget = useRef(new THREE.Vector3(0, 0.15, 0));

  useFrame((_, delta) => {
    if (document.hidden) return;
    const clampedDelta = Math.min(delta, 0.05);
    const { scrollProgress, pointerX, pointerY, touchTiltX, touchTiltY } =
      useSceneStore.getState().transient;

    sampleCameraPos(scrollProgress, targetPos.current);

    if (isMobile) {
      targetPos.current.x = 0;
      targetPos.current.z += 1.05;
    }

    const px = isMobile ? touchTiltX * 0.4 : pointerX;
    const py = isMobile ? touchTiltY * 0.4 : pointerY;
    const parallaxScale = prefersReducedMotion ? 0 : 1;

    const goalX = targetPos.current.x + px * 0.14 * parallaxScale;
    const goalY = targetPos.current.y + py * 0.09 * parallaxScale;
    const goalZ = targetPos.current.z;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      goalX,
      3.5,
      clampedDelta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      goalY,
      3.5,
      clampedDelta,
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      goalZ,
      3.5,
      clampedDelta,
    );

    const lookX = isMobile ? 0 : px * 0.06 * parallaxScale;
    const lookY = 0.12 + py * 0.04 * parallaxScale;
    lookTarget.current.x = THREE.MathUtils.damp(
      lookTarget.current.x,
      lookX,
      4,
      clampedDelta,
    );
    lookTarget.current.y = THREE.MathUtils.damp(
      lookTarget.current.y,
      lookY,
      4,
      clampedDelta,
    );
    camera.lookAt(lookTarget.current);
  });

  return null;
}
