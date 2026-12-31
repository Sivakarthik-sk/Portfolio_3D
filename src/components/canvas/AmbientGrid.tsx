import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';

interface AmbientGridProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

const DARK_RING_COLOR = new THREE.Color('#38bdf8');
const LIGHT_RING_COLOR = new THREE.Color('#0284c7');
const DARK_DISC_COLOR = new THREE.Color('#0c1322');
const LIGHT_DISC_COLOR = new THREE.Color('#e2e8f0');
const DARK_DUST_COLOR = new THREE.Color('#bae6fd');
const LIGHT_DUST_COLOR = new THREE.Color('#0284c7');

export function AmbientGrid({ isMobile, prefersReducedMotion }: AmbientGridProps) {
  const dustRef = useRef<THREE.Points>(null);
  const haloRef = useRef<THREE.Group>(null);
  const innerRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const discMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const dustMatRef = useRef<THREE.PointsMaterial>(null);

  const particleCount = isMobile ? 36 : 72;

  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const ph = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 19341.123;
      const s3 = Math.sin(i * 45.164) * 82913.71;
      const rx = s1 - Math.floor(s1);
      const ry = s2 - Math.floor(s2);
      const rz = s3 - Math.floor(s3);

      pos[i * 3] = (rx - 0.5) * 9.5;
      pos[i * 3 + 1] = (ry - 0.45) * 5.2;
      pos[i * 3 + 2] = (rz - 0.5) * 6.0 - 1.2;
      ph[i] = rx * Math.PI * 2;
    }
    return { positions: pos, phases: ph };
  }, [particleCount]);

  useFrame((state, delta) => {
    if (document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const store = useSceneStore.getState();
    const progress = store.transient.scrollProgress;
    const isLight = store.theme === 'light';
    const inShowcase =
      store.activeSection === 'showcase' ||
      (progress >= 0.355 && progress <= 0.585);

    if (haloRef.current) {
      haloRef.current.visible = !inShowcase;
    }

    if (innerRingMatRef.current) {
      innerRingMatRef.current.color.lerp(
        isLight ? LIGHT_RING_COLOR : DARK_RING_COLOR,
        dt * 5,
      );
      innerRingMatRef.current.opacity = THREE.MathUtils.damp(
        innerRingMatRef.current.opacity,
        isLight ? 0.22 : 0.14,
        5,
        dt,
      );
    }

    if (discMatRef.current) {
      discMatRef.current.color.lerp(
        isLight ? LIGHT_DISC_COLOR : DARK_DISC_COLOR,
        dt * 5,
      );
      discMatRef.current.opacity = THREE.MathUtils.damp(
        discMatRef.current.opacity,
        isLight ? 0.45 : 0.28,
        5,
        dt,
      );
    }

    if (dustMatRef.current) {
      dustMatRef.current.color.lerp(
        isLight ? LIGHT_DUST_COLOR : DARK_DUST_COLOR,
        dt * 5,
      );
      dustMatRef.current.opacity = THREE.MathUtils.damp(
        dustMatRef.current.opacity,
        isLight ? 0.18 : 0.26,
        5,
        dt,
      );
    }

    if (haloRef.current) {
      const showcaseFade =
        progress > 0.34 && progress < 0.6
          ? Math.max(
              0.12,
              1 - Math.sin(((progress - 0.34) / (0.6 - 0.34)) * Math.PI),
            )
          : 1;
      haloRef.current.scale.setScalar(0.9 + showcaseFade * 0.1);
    }

    if (dustRef.current && !prefersReducedMotion) {
      const t = state.clock.elapsedTime;
      const posAttr = dustRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += Math.sin(t * 0.45 + phases[i]) * dt * 0.035;
      }
      posAttr.needsUpdate = true;
      dustRef.current.rotation.y = THREE.MathUtils.damp(
        dustRef.current.rotation.y,
        Math.sin(t * 0.08) * 0.08,
        2,
        dt,
      );
    }
  });

  return (
    <group>
      {/* Subtle radial studio floor rings */}
      <group ref={haloRef} position={[0, -1.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[1.05, 1.08, 72]} />
          <meshBasicMaterial
            ref={innerRingMatRef}
            color="#38bdf8"
            transparent
            opacity={0.14}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <ringGeometry args={[1.85, 1.87, 72]} />
          <meshBasicMaterial
            color="#94a3b8"
            transparent
            opacity={0.09}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <circleGeometry args={[3.4, 64]} />
          <meshBasicMaterial
            ref={discMatRef}
            color="#0c1322"
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Faint floating dust motes */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={dustMatRef}
          color="#bae6fd"
          size={0.022}
          transparent
          opacity={0.26}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
