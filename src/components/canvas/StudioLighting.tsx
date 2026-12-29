import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';

interface StudioLightingProps {
  isMobile: boolean;
}

const DARK_AMBIENT = new THREE.Color('#cbd5e1');
const LIGHT_AMBIENT = new THREE.Color('#ffffff');
const DARK_RIM = new THREE.Color('#38bdf8');
const LIGHT_RIM = new THREE.Color('#0284c7');
const DARK_KEY = new THREE.Color('#f8fafc');
const LIGHT_KEY = new THREE.Color('#ffffff');

export function StudioLighting({ isMobile }: StudioLightingProps) {
  const theme = useSceneStore((s) => s.theme);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((_, delta) => {
    if (document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const isLight = useSceneStore.getState().theme === 'light';

    if (ambientRef.current) {
      ambientRef.current.color.lerp(isLight ? LIGHT_AMBIENT : DARK_AMBIENT, dt * 5);
      ambientRef.current.intensity = THREE.MathUtils.damp(
        ambientRef.current.intensity,
        isLight ? 0.85 : 0.24,
        5,
        dt,
      );
    }

    if (keyLightRef.current) {
      keyLightRef.current.color.lerp(isLight ? LIGHT_KEY : DARK_KEY, dt * 5);
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        isLight ? 1.55 : 1.15,
        5,
        dt,
      );
    }

    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(isLight ? LIGHT_RIM : DARK_RIM, dt * 5);
      rimLightRef.current.intensity = THREE.MathUtils.damp(
        rimLightRef.current.intensity,
        isLight ? 0.85 : 0.95,
        5,
        dt,
      );
    }
  });

  const isLightMode = theme === 'light';

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.24} color="#cbd5e1" />
      <directionalLight
        ref={keyLightRef}
        position={[3.5, 5.5, 4.5]}
        intensity={1.15}
        color="#f8fafc"
      />
      <directionalLight
        ref={rimLightRef}
        position={[-4.5, 2.0, -3.5]}
        intensity={0.95}
        color="#38bdf8"
      />

      {/* Procedural Studio HDRI with zero external network URLs */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isLightMode ? 2.6 : 2.2}
          color="#ffffff"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isLightMode ? 1.8 : 3.5}
          color={isLightMode ? '#bae6fd' : '#38bdf8'}
          position={[-6, 2, -3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[3, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isLightMode ? 2.1 : 1.4}
          color={isLightMode ? '#f1f5f9' : '#dbeafe'}
          position={[6, 1, 2]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[5, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isLightMode ? 1.15 : 0.6}
          color={isLightMode ? '#e2e8f0' : '#1e293b'}
          position={[0, -4, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
        />
      </Environment>

      {/* Desktop-only ContactShadows & Post-processing to lock 60 FPS on mobile */}
      {!isMobile && (
        <>
          <ContactShadows
            position={[0, -1.9, 0]}
            opacity={isLightMode ? 0.24 : 0.45}
            scale={8}
            blur={isLightMode ? 2.9 : 2.4}
            far={4}
            resolution={512}
            color={isLightMode ? '#0f172a' : '#02040a'}
          />
          <EffectComposer multisampling={4}>
            <Bloom
              mipmapBlur
              luminanceThreshold={isLightMode ? 1.35 : 1.15}
              intensity={isLightMode ? 0.35 : 0.75}
            />
            <Vignette
              eskil={false}
              offset={0.25}
              darkness={isLightMode ? 0.14 : 0.45}
            />
          </EffectComposer>
        </>
      )}
    </>
  );
}
