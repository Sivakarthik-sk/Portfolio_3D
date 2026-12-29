import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { RoundedBox, useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';

/**
 * Custom .glb Drop-In Adapter:
 * Swap `null` for `'/robot.glb'` after placing a rigged GLB model in `public/robot.glb`.
 */
const CUSTOM_MODEL_URL: string | null = null;

interface GreetingRobotProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

interface RobotPoseKeyframe {
  t: number;
  pos: [number, number, number];
  rotY: number;
  rotZ: number;
  scale: number;
}

const ROBOT_KEYFRAMES: RobotPoseKeyframe[] = [
  // 1. Hero (0% - 16%)
  { t: 0.0, pos: [0, -0.66, 0], rotY: 0, rotZ: 0, scale: 0.84 },
  { t: 0.14, pos: [0, -0.66, 0], rotY: 0, rotZ: 0, scale: 0.84 },
  // 2. About & Metrics (16% - 36%)
  { t: 0.19, pos: [2.08, -0.32, -0.3], rotY: -0.38, rotZ: 0.04, scale: 0.9 },
  { t: 0.34, pos: [2.08, -0.32, -0.3], rotY: -0.38, rotZ: 0.04, scale: 0.9 },
  // 3. Flagship Apple Scroll (36% - 58%)
  { t: 0.37, pos: [0.4, -1.6, -3.6], rotY: 0, rotZ: 0, scale: 0.01 },
  { t: 0.56, pos: [-0.8, -1.6, -3.6], rotY: 0, rotZ: 0, scale: 0.01 },
  // 4. Selected Projects (58% - 76%)
  { t: 0.6, pos: [-2.26, -0.35, -0.8], rotY: 0.36, rotZ: -0.02, scale: 0.86 },
  { t: 0.74, pos: [-2.26, -0.35, -0.8], rotY: 0.36, rotZ: -0.02, scale: 0.86 },
  { t: 0.758, pos: [0.0, -0.9, -2.6], rotY: 0, rotZ: 0, scale: 0.28 },
  // 5. Research & Timeline (76% - 90%)
  { t: 0.78, pos: [2.08, -0.25, -0.6], rotY: -0.38, rotZ: 0.02, scale: 0.86 },
  { t: 0.89, pos: [2.08, -0.25, -0.6], rotY: -0.38, rotZ: 0.02, scale: 0.86 },
  // 6. Contact Footer (90% - 100%)
  { t: 0.945, pos: [0, -0.34, 0.2], rotY: 0, rotZ: 0, scale: 0.78 },
  { t: 1.0, pos: [0, -0.34, 0.2], rotY: 0, rotZ: 0, scale: 0.78 },
];

const DARK_OPTIC = new THREE.Color('#38bdf8');
const LIGHT_OPTIC = new THREE.Color('#0284c7');
const DARK_TITANIUM = new THREE.Color('#1b1f29');
const LIGHT_TITANIUM = new THREE.Color('#141822');

function sampleRobotPose(t: number) {
  if (t <= ROBOT_KEYFRAMES[0].t) return ROBOT_KEYFRAMES[0];
  const last = ROBOT_KEYFRAMES[ROBOT_KEYFRAMES.length - 1];
  if (t >= last.t) return last;

  for (let i = 0; i < ROBOT_KEYFRAMES.length - 1; i++) {
    const a = ROBOT_KEYFRAMES[i];
    const b = ROBOT_KEYFRAMES[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(b.t - a.t, 0.0001);
      const local = (t - a.t) / span;
      const s = local * local * (3 - 2 * local);
      return {
        t,
        pos: [
          THREE.MathUtils.lerp(a.pos[0], b.pos[0], s),
          THREE.MathUtils.lerp(a.pos[1], b.pos[1], s),
          THREE.MathUtils.lerp(a.pos[2], b.pos[2], s),
        ] as [number, number, number],
        rotY: THREE.MathUtils.lerp(a.rotY, b.rotY, s),
        rotZ: THREE.MathUtils.lerp(a.rotZ, b.rotZ, s),
        scale: THREE.MathUtils.lerp(a.scale, b.scale, s),
      };
    }
  }
  return last;
}

function CustomGltfModel({ url }: { url: string }) {
  const gltf = useGLTF(url);
  const { actions } = useAnimations(gltf.animations, gltf.scene);

  useEffect(() => {
    const firstAction = Object.values(actions)[0];
    firstAction?.reset().fadeIn(0.4).play();
  }, [actions]);

  return <primitive object={gltf.scene} />;
}

export function GreetingRobot({
  isMobile,
  prefersReducedMotion,
}: GreetingRobotProps) {
  const robotRootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const neckRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);

  const leftEyeCapsuleRef = useRef<THREE.Mesh>(null);
  const rightEyeCapsuleRef = useRef<THREE.Mesh>(null);
  const leftEyeHappyRef = useRef<THREE.Mesh>(null);
  const rightEyeHappyRef = useRef<THREE.Mesh>(null);

  const equalizerBarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const thinkDotRefs = useRef<(THREE.Mesh | null)[]>([]);
  const celebrateRingRef = useRef<THREE.Mesh>(null);

  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);

  // Blink & theme double-blink timers
  const blinkTimerRef = useRef(2.8);
  const blinkElapsedRef = useRef(-1);
  const doubleBlinkQueuedRef = useRef(false);

  // Wave & Celebrate & ThemeReact nonces
  const lastWaveNonceRef = useRef(0);
  const waveElapsedRef = useRef(-1);
  const WAVE_DURATION = 1.85;

  const lastCelebrateNonceRef = useRef(0);
  const celebrateElapsedRef = useRef(-1);
  const CELEBRATE_DURATION = 1.65;

  const lastThemeReactNonceRef = useRef(0);
  const themeReactElapsedRef = useRef(-1);
  const THEME_REACT_DURATION = 0.7;

  // Shared PBR materials
  const materials = useMemo(() => {
    const ceramic = new THREE.MeshPhysicalMaterial({
      color: '#eef1f6',
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
    });
    const titanium = new THREE.MeshStandardMaterial({
      color: '#1b1f29',
      roughness: 0.36,
      metalness: 0.85,
    });
    const visor = new THREE.MeshPhysicalMaterial({
      color: '#05070c',
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 1.0,
    });
    const cyanOptic = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 2.35,
      toneMapped: false,
      roughness: 0.15,
    });
    const cyanTrim = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 1.8,
      toneMapped: false,
      roughness: 0.2,
    });
    const pulseRing = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return { ceramic, titanium, visor, cyanOptic, cyanTrim, pulseRing };
  }, []);

  useEffect(() => {
    return () => {
      materials.ceramic.dispose();
      materials.titanium.dispose();
      materials.visor.dispose();
      materials.cyanOptic.dispose();
      materials.cyanTrim.dispose();
      materials.pulseRing.dispose();
    };
  }, [materials]);

  const handleRobotClick = (e: ThreeEvent<MouseEvent>) => {
    const domTarget = e.nativeEvent.target as HTMLElement | null;
    if (
      domTarget?.closest(
        'a, button, input, select, textarea, [role="button"], [data-no-robot-click="true"]',
      )
    ) {
      return;
    }
    e.stopPropagation();
    useSceneStore.getState().triggerWave();
  };

  const handleRobotDoubleClick = (e: ThreeEvent<MouseEvent>) => {
    const domTarget = e.nativeEvent.target as HTMLElement | null;
    if (
      domTarget?.closest(
        'a, button, input, select, textarea, [role="button"], [data-no-robot-click="true"]',
      )
    ) {
      return;
    }
    e.stopPropagation();
    useSceneStore.getState().triggerCelebrate();
  };

  const handlePointerOver = () => {
    if (!isMobile) {
      document.body.style.cursor = 'pointer';
      useSceneStore.getState().setCursorInteractive(true);
    }
  };

  const handlePointerOut = () => {
    if (!isMobile) {
      document.body.style.cursor = '';
      useSceneStore.getState().setCursorInteractive(false);
    }
  };

  useFrame((state, delta) => {
    if (document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const store = useSceneStore.getState();
    const {
      scrollProgress,
      pointerX,
      pointerY,
      touchTiltX,
      touchTiltY,
      speechPulse,
    } = store.transient;

    const isLight = store.theme === 'light';

    // Smoothly lerp PBR optic & titanium colors for Dark/Light studio modes
    const targetOptic = isLight ? LIGHT_OPTIC : DARK_OPTIC;
    const targetTitanium = isLight ? LIGHT_TITANIUM : DARK_TITANIUM;
    materials.cyanOptic.color.lerp(targetOptic, dt * 6);
    materials.cyanOptic.emissive.lerp(targetOptic, dt * 6);
    materials.cyanOptic.emissiveIntensity = THREE.MathUtils.damp(
      materials.cyanOptic.emissiveIntensity,
      isLight ? 1.85 : 2.35,
      6,
      dt,
    );
    materials.cyanTrim.color.lerp(targetOptic, dt * 6);
    materials.cyanTrim.emissive.lerp(targetOptic, dt * 6);
    materials.titanium.color.lerp(targetTitanium, dt * 6);
    materials.pulseRing.color.lerp(targetOptic, dt * 6);

    // Detect wave, celebrate, and themeReact triggers
    if (store.waveNonce !== lastWaveNonceRef.current) {
      lastWaveNonceRef.current = store.waveNonce;
      waveElapsedRef.current = 0;
    }
    if (store.celebrateNonce !== lastCelebrateNonceRef.current) {
      lastCelebrateNonceRef.current = store.celebrateNonce;
      celebrateElapsedRef.current = 0;
    }
    if (store.themeReactNonce !== lastThemeReactNonceRef.current) {
      lastThemeReactNonceRef.current = store.themeReactNonce;
      themeReactElapsedRef.current = 0;
      blinkElapsedRef.current = 0;
      doubleBlinkQueuedRef.current = true;
    }

    const isWaving =
      waveElapsedRef.current >= 0 && waveElapsedRef.current < WAVE_DURATION;
    if (waveElapsedRef.current >= 0) {
      waveElapsedRef.current += dt;
      if (waveElapsedRef.current >= WAVE_DURATION) {
        waveElapsedRef.current = -1;
        if (store.robotAction === 'wave') {
          store.setRobotAction(
            store.isSpeaking ? 'talk' : store.isThinking ? 'think' : 'idle',
          );
        }
      }
    }

    const isCelebrating =
      celebrateElapsedRef.current >= 0 &&
      celebrateElapsedRef.current < CELEBRATE_DURATION;
    if (celebrateElapsedRef.current >= 0) {
      celebrateElapsedRef.current += dt;
      if (celebrateElapsedRef.current >= CELEBRATE_DURATION) {
        celebrateElapsedRef.current = -1;
        if (store.robotAction === 'celebrate') {
          store.setRobotAction(
            store.isSpeaking ? 'talk' : store.isThinking ? 'think' : 'idle',
          );
        }
      }
    }

    const isThemeReacting =
      themeReactElapsedRef.current >= 0 &&
      themeReactElapsedRef.current < THEME_REACT_DURATION;
    if (themeReactElapsedRef.current >= 0) {
      themeReactElapsedRef.current += dt;
      if (themeReactElapsedRef.current >= THEME_REACT_DURATION) {
        themeReactElapsedRef.current = -1;
      }
    }

    const isSpeaking = store.isSpeaking;
    const isThinking = store.isThinking && !isSpeaking;

    // 1. Scroll pose + Chat-open orientation
    const pose = sampleRobotPose(scrollProgress);
    const inContentBand = scrollProgress > 0.16 && scrollProgress < 0.9;
    const mobileScale =
      isMobile && inContentBand
        ? Math.min(pose.scale, 0.43)
        : isMobile
          ? pose.scale * 0.78
          : pose.scale;

    const chatShiftX = !isMobile && store.isChatOpen ? -0.45 : 0;
    const celebrateHop = isCelebrating
      ? Math.sin((celebrateElapsedRef.current / CELEBRATE_DURATION) * Math.PI) *
        0.32
      : 0;

    const targetX = (isMobile ? 0 : pose.pos[0]) + chatShiftX;
    const targetY =
      (isMobile
        ? inContentBand
          ? 1.34
          : pose.pos[1] + 0.1
        : pose.pos[1]) +
      celebrateHop +
      (prefersReducedMotion ? 0 : Math.sin(t * 1.45) * 0.055);
    const targetZ = isMobile ? pose.pos[2] - 0.4 : pose.pos[2];

    if (robotRootRef.current) {
      robotRootRef.current.position.x = THREE.MathUtils.damp(
        robotRootRef.current.position.x,
        targetX,
        5.5,
        dt,
      );
      robotRootRef.current.position.y = THREE.MathUtils.damp(
        robotRootRef.current.position.y,
        targetY,
        5.5,
        dt,
      );
      robotRootRef.current.position.z = THREE.MathUtils.damp(
        robotRootRef.current.position.z,
        targetZ,
        5.5,
        dt,
      );

      const nextScale = THREE.MathUtils.damp(
        robotRootRef.current.scale.x,
        mobileScale,
        6.0,
        dt,
      );
      robotRootRef.current.scale.setScalar(nextScale);
      robotRootRef.current.visible = nextScale > 0.04;
    }

    // Celebrate thruster ring pulse
    if (celebrateRingRef.current) {
      if (isCelebrating) {
        const p = celebrateElapsedRef.current / CELEBRATE_DURATION;
        const ringScale = 0.5 + p * 2.4;
        celebrateRingRef.current.scale.setScalar(ringScale);
        materials.pulseRing.opacity = (1 - p) * 0.72;
        celebrateRingRef.current.visible = true;
      } else {
        materials.pulseRing.opacity = 0;
        celebrateRingRef.current.visible = false;
      }
    }

    // 2. Global pointer / mobile idle pan + touch tilt
    const inputX = isMobile
      ? (prefersReducedMotion ? 0 : Math.sin(t * 0.65) * 0.28) + touchTiltX * 0.65
      : pointerX;
    const inputY = isMobile
      ? (prefersReducedMotion ? 0 : Math.cos(t * 0.5) * 0.14) + touchTiltY * 0.45
      : pointerY;

    const chatYawBias = !isMobile && store.isChatOpen ? 0.24 : 0;
    const headYaw = THREE.MathUtils.clamp(
      inputX * 0.52 + chatYawBias,
      -0.55,
      0.55,
    );
    const headPitch = THREE.MathUtils.clamp(-inputY * 0.32, -0.32, 0.35);

    if (torsoRef.current) {
      const celebrateSpin = isCelebrating
        ? (celebrateElapsedRef.current / CELEBRATE_DURATION) * Math.PI * 2
        : 0;
      const talkSway = isSpeaking ? Math.sin(t * 4.2) * 0.035 : 0;
      const targetTorsoY =
        (isMobile ? pose.rotY * 0.4 : pose.rotY) +
        inputX * 0.18 +
        chatYawBias * 0.5 +
        celebrateSpin;
      const targetTorsoX = -inputY * 0.08 + (isSpeaking ? Math.sin(t * 6) * 0.02 : 0);
      const targetTorsoZ = (isMobile ? 0 : pose.rotZ) - inputX * 0.05 + talkSway;

      torsoRef.current.rotation.y = isCelebrating
        ? targetTorsoY
        : THREE.MathUtils.damp(torsoRef.current.rotation.y, targetTorsoY, 3.0, dt);
      torsoRef.current.rotation.x = THREE.MathUtils.damp(
        torsoRef.current.rotation.x,
        targetTorsoX,
        3.0,
        dt,
      );
      torsoRef.current.rotation.z = THREE.MathUtils.damp(
        torsoRef.current.rotation.z,
        targetTorsoZ,
        3.0,
        dt,
      );
    }

    if (neckRef.current) {
      neckRef.current.rotation.y = THREE.MathUtils.damp(
        neckRef.current.rotation.y,
        headYaw * 0.22,
        4.2,
        dt,
      );
      neckRef.current.rotation.x = THREE.MathUtils.damp(
        neckRef.current.rotation.x,
        headPitch * 0.2,
        4.2,
        dt,
      );
    }

    if (headRef.current) {
      const talkNod = isSpeaking ? Math.sin(t * 8.5) * 0.045 : 0;
      const thinkTilt = isThinking ? 0.22 : isThemeReacting ? -0.14 : 0;
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        headYaw * 0.82,
        5.0,
        dt,
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        headPitch * 0.82 + talkNod,
        5.5,
        dt,
      );
      headRef.current.rotation.z = THREE.MathUtils.damp(
        headRef.current.rotation.z,
        -inputX * 0.06 + thinkTilt,
        5.5,
        dt,
      );
    }

    // 3. Leading gaze eyes offset (lambda = 10)
    if (eyesRef.current) {
      const targetEyeX = THREE.MathUtils.clamp(
        inputX * 0.065 + chatYawBias * 0.12,
        -0.075,
        0.075,
      );
      const targetEyeY = THREE.MathUtils.clamp(inputY * 0.042, -0.045, 0.045);
      eyesRef.current.position.x = THREE.MathUtils.damp(
        eyesRef.current.position.x,
        targetEyeX,
        10.0,
        dt,
      );
      eyesRef.current.position.y = THREE.MathUtils.damp(
        eyesRef.current.position.y,
        0.015 + targetEyeY,
        10.0,
        dt,
      );
    }

    // 4. Organic Blink + Double-Blink + Eye Mood
    blinkTimerRef.current -= dt;
    if (blinkTimerRef.current <= 0 && blinkElapsedRef.current < 0) {
      blinkElapsedRef.current = 0;
      blinkTimerRef.current = 2.8 + Math.random() * 2.7;
    }

    let blinkScaleY = 1;
    if (blinkElapsedRef.current >= 0) {
      blinkElapsedRef.current += dt;
      if (blinkElapsedRef.current < 0.07) {
        blinkScaleY = THREE.MathUtils.lerp(1, 0.06, blinkElapsedRef.current / 0.07);
      } else if (blinkElapsedRef.current < 0.165) {
        blinkScaleY = THREE.MathUtils.lerp(
          0.06,
          1,
          (blinkElapsedRef.current - 0.07) / 0.095,
        );
      } else if (doubleBlinkQueuedRef.current) {
        doubleBlinkQueuedRef.current = false;
        blinkElapsedRef.current = 0;
        blinkScaleY = 1;
      } else {
        blinkElapsedRef.current = -1;
        blinkScaleY = 1;
      }
    }

    const activeMood =
      isWaving || isCelebrating
        ? 'happy'
        : isThinking
          ? 'focused'
          : store.robotMood;
    const isHappy = activeMood === 'happy';
    const isFocused = activeMood === 'focused';

    const capsuleTargetScaleX = isHappy ? 0.01 : isFocused ? 1.28 : 1.0;
    const capsuleTargetScaleY =
      (isHappy ? 0.01 : isFocused ? 0.44 : 1.0) * blinkScaleY;
    const crescentTargetScale = isHappy ? blinkScaleY : 0.001;

    if (leftEyeCapsuleRef.current && rightEyeCapsuleRef.current) {
      leftEyeCapsuleRef.current.scale.x = THREE.MathUtils.damp(
        leftEyeCapsuleRef.current.scale.x,
        capsuleTargetScaleX,
        16,
        dt,
      );
      leftEyeCapsuleRef.current.scale.y = THREE.MathUtils.damp(
        leftEyeCapsuleRef.current.scale.y,
        capsuleTargetScaleY,
        24,
        dt,
      );
      rightEyeCapsuleRef.current.scale.x = leftEyeCapsuleRef.current.scale.x;
      rightEyeCapsuleRef.current.scale.y = leftEyeCapsuleRef.current.scale.y;
    }

    if (leftEyeHappyRef.current && rightEyeHappyRef.current) {
      const s = THREE.MathUtils.damp(
        leftEyeHappyRef.current.scale.x,
        crescentTargetScale,
        16,
        dt,
      );
      leftEyeHappyRef.current.scale.set(s, s, s);
      rightEyeHappyRef.current.scale.set(s, s, s);
      leftEyeHappyRef.current.visible = s > 0.02;
      rightEyeHappyRef.current.visible = s > 0.02;
    }

    // 5. 5-Bar Glowing Cyan Voice Equalizer + 3-Dot Thinking Loader
    const barMultipliers = [0.68, 0.94, 1.18, 0.94, 0.68];
    for (let i = 0; i < 5; i++) {
      const bar = equalizerBarRefs.current[i];
      if (!bar) continue;
      const osc =
        0.45 +
        0.55 *
          Math.abs(
            Math.sin(t * (14 + i * 2.1) + i * 1.15) *
              Math.cos(t * 7.5 + i * 0.6),
          );
      const energy = isSpeaking
        ? Math.max(0.28, speechPulse * 0.65 + osc * 0.6) * barMultipliers[i]
        : 0.001;
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, energy, 24, dt);
      bar.visible = bar.scale.y > 0.025;
    }

    for (let i = 0; i < 3; i++) {
      const dot = thinkDotRefs.current[i];
      if (!dot) continue;
      const dotPulse = isThinking
        ? 0.55 + 0.55 * Math.max(0, Math.sin(t * 6.5 - i * 0.85))
        : 0.001;
      const s = THREE.MathUtils.damp(dot.scale.x, dotPulse, 18, dt);
      dot.scale.setScalar(s);
      dot.visible = s > 0.04;
    }

    // 6. Arm Postures: Natural Splay (±0.14 rad), Wave, Celebrate, Think, Talk
    if (rightShoulderRef.current && rightElbowRef.current) {
      if (isCelebrating) {
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          2.25 + Math.sin(t * 12) * 0.14,
          10.0,
          dt,
        );
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          -0.25,
          10.0,
          dt,
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          0.25,
          10.0,
          dt,
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          -0.15,
          10.0,
          dt,
        );
      } else if (isWaving) {
        const waveT = waveElapsedRef.current;
        const waveOsc = Math.sin(waveT * 9.0) * 0.38;
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          2.35,
          9.0,
          dt,
        );
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          -0.25,
          8.0,
          dt,
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          0.42 + waveOsc,
          14.0,
          dt,
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          -0.12,
          8.0,
          dt,
        );
      } else if (isThinking) {
        // Lift right hand gently near chin
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          0.52,
          6.0,
          dt,
        );
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          -0.78,
          6.0,
          dt,
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          0.65,
          6.0,
          dt,
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          -0.85,
          6.0,
          dt,
        );
      } else if (isSpeaking) {
        // Open-hand conversational gesture
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          -0.24 + Math.sin(t * 5.2) * 0.08,
          6.0,
          dt,
        );
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          -0.28 + Math.cos(t * 4.1) * 0.1,
          6.0,
          dt,
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          0.12,
          6.0,
          dt,
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          -0.46 + Math.sin(t * 6.4) * 0.12,
          7.0,
          dt,
        );
      } else {
        // Relaxed natural posture (-0.14 rad outward Z, -0.18 rad elbow bend X)
        const idleSway = prefersReducedMotion ? 0 : Math.sin(t * 1.45 + 0.5) * 0.045;
        rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.z,
          -0.14 + idleSway,
          5.0,
          dt,
        );
        rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          rightShoulderRef.current.rotation.x,
          inputY * 0.08,
          5.0,
          dt,
        );
        rightElbowRef.current.rotation.z = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.z,
          -0.1,
          5.0,
          dt,
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.damp(
          rightElbowRef.current.rotation.x,
          -0.18,
          5.0,
          dt,
        );
      }
    }

    if (leftShoulderRef.current && leftElbowRef.current) {
      if (isCelebrating) {
        leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          leftShoulderRef.current.rotation.z,
          -2.25 - Math.sin(t * 12) * 0.14,
          10.0,
          dt,
        );
        leftShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          leftShoulderRef.current.rotation.x,
          -0.25,
          10.0,
          dt,
        );
        leftElbowRef.current.rotation.z = THREE.MathUtils.damp(
          leftElbowRef.current.rotation.z,
          -0.25,
          10.0,
          dt,
        );
        leftElbowRef.current.rotation.x = THREE.MathUtils.damp(
          leftElbowRef.current.rotation.x,
          -0.15,
          10.0,
          dt,
        );
      } else if (isSpeaking) {
        leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          leftShoulderRef.current.rotation.z,
          0.24 - Math.sin(t * 4.8) * 0.07,
          6.0,
          dt,
        );
        leftShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          leftShoulderRef.current.rotation.x,
          -0.24 - Math.cos(t * 3.8) * 0.08,
          6.0,
          dt,
        );
        leftElbowRef.current.rotation.z = THREE.MathUtils.damp(
          leftElbowRef.current.rotation.z,
          -0.1,
          6.0,
          dt,
        );
        leftElbowRef.current.rotation.x = THREE.MathUtils.damp(
          leftElbowRef.current.rotation.x,
          -0.42 + Math.cos(t * 5.8) * 0.1,
          7.0,
          dt,
        );
      } else {
        const leftSway = prefersReducedMotion ? 0 : Math.sin(t * 1.45 + 2.2) * 0.045;
        const counterbalance = isWaving ? -0.22 : 0.14;
        leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(
          leftShoulderRef.current.rotation.z,
          counterbalance + leftSway,
          5.0,
          dt,
        );
        leftShoulderRef.current.rotation.x = THREE.MathUtils.damp(
          leftShoulderRef.current.rotation.x,
          -inputY * 0.06,
          5.0,
          dt,
        );
        leftElbowRef.current.rotation.z = THREE.MathUtils.damp(
          leftElbowRef.current.rotation.z,
          0.1,
          5.0,
          dt,
        );
        leftElbowRef.current.rotation.x = THREE.MathUtils.damp(
          leftElbowRef.current.rotation.x,
          -0.18,
          5.0,
          dt,
        );
      }
    }
  });

  if (CUSTOM_MODEL_URL) {
    return (
      <group
        ref={robotRootRef}
        onClick={handleRobotClick}
        onDoubleClick={handleRobotDoubleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <group ref={torsoRef}>
          <group ref={headRef}>
            <Suspense fallback={null}>
              <CustomGltfModel url={CUSTOM_MODEL_URL} />
            </Suspense>
          </group>
        </group>
      </group>
    );
  }

  return (
    <group
      ref={robotRootRef}
      onClick={handleRobotClick}
      onDoubleClick={handleRobotDoubleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      <group ref={torsoRef}>
        {/* Sculpted Ceramic Tapered Chest Shell */}
        <RoundedBox
          args={[0.96, 1.02, 0.66]}
          radius={0.28}
          smoothness={10}
          position={[0, 0.02, 0]}
          material={materials.ceramic}
        />

        {/* Upper Collar Trim Arc (cleanly clear of chest front face) */}
        <mesh
          position={[0, 0.46, 0.06]}
          rotation={[Math.PI / 2 - 0.18, 0, Math.PI]}
          material={materials.titanium}
        >
          <torusGeometry args={[0.31, 0.036, 14, 36, Math.PI * 1.15]} />
        </mesh>

        {/* Recessed Sternum Cyan Core Strip (proud of chest shell z=0.33) */}
        <mesh position={[0, 0.12, 0.34]} material={materials.titanium}>
          <boxGeometry args={[0.26, 0.075, 0.025]} />
        </mesh>
        <RoundedBox
          args={[0.18, 0.03, 0.024]}
          radius={0.012}
          smoothness={6}
          position={[0, 0.12, 0.352]}
          material={materials.cyanTrim}
        />

        {/* Brushed Titanium Inner Core / Waist Capsule */}
        <mesh position={[0, -0.58, 0]} material={materials.titanium}>
          <capsuleGeometry args={[0.23, 0.28, 12, 24]} />
        </mesh>

        {/* Waist Ceramic Guard Ring */}
        <mesh
          position={[0, -0.45, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.ceramic}
        >
          <torusGeometry args={[0.29, 0.042, 14, 36]} />
        </mesh>

        {/* Floating Thruster Base Ring + Cyan Downward Emitter */}
        <mesh
          position={[0, -0.86, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.titanium}
        >
          <torusGeometry args={[0.21, 0.035, 14, 32]} />
        </mesh>
        <mesh
          position={[0, -0.88, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={materials.cyanOptic}
        >
          <ringGeometry args={[0.07, 0.16, 32]} />
        </mesh>
        <mesh
          ref={celebrateRingRef}
          position={[0, -0.92, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={materials.pulseRing}
          visible={false}
        >
          <ringGeometry args={[0.38, 0.48, 48]} />
        </mesh>
        <pointLight
          position={[0, -1.05, 0]}
          color="#38bdf8"
          intensity={0.65}
          distance={2.2}
          decay={2}
        />

        {/* Articulated Dual-Ring Titanium Neck */}
        <group ref={neckRef} position={[0, 0.57, 0]}>
          <mesh position={[0, 0.05, 0]} material={materials.titanium}>
            <cylinderGeometry args={[0.145, 0.175, 0.18, 24]} />
          </mesh>
          <mesh
            position={[0, 0.05, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={materials.titanium}
          >
            <torusGeometry args={[0.175, 0.024, 12, 28]} />
          </mesh>

          {/* Head Group (Pivot centered at neck base) */}
          <group ref={headRef} position={[0, 0.43, 0]}>
            {/* Outer Helmet Shell (high smoothness, clean geometry) */}
            <RoundedBox
              args={[1.18, 0.86, 0.92]}
              radius={0.34}
              smoothness={12}
              material={materials.ceramic}
            />

            {/* Side Acoustic Ear Pods + Cyan LED Accents */}
            <group position={[-0.615, 0.0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.titanium}>
                <cylinderGeometry args={[0.17, 0.15, 0.09, 24]} />
              </mesh>
              <mesh
                position={[-0.048, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                material={materials.cyanTrim}
              >
                <torusGeometry args={[0.115, 0.012, 10, 28]} />
              </mesh>
            </group>

            <group position={[0.615, 0.0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.titanium}>
                <cylinderGeometry args={[0.15, 0.17, 0.09, 24]} />
              </mesh>
              <mesh
                position={[0.048, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                material={materials.cyanTrim}
              >
                <torusGeometry args={[0.115, 0.012, 10, 28]} />
              </mesh>
            </group>

            {/* Recessed Titanium Visor Bezel cleanly offset proud of helmet front (0.46) */}
            <RoundedBox
              args={[0.96, 0.6, 0.1]}
              radius={0.2}
              smoothness={10}
              position={[0, -0.01, 0.445]}
              material={materials.titanium}
            />

            {/* Glossy Obsidian Glass Visor cleanly proud (+0.028) of bezel front (0.495) */}
            <RoundedBox
              args={[0.9, 0.54, 0.09]}
              radius={0.18}
              smoothness={10}
              position={[0, -0.01, 0.478]}
              material={materials.visor}
            />

            {/* Expressive Cyan Optics + Voice Equalizer + Thinking Dots */}
            <group ref={eyesRef} position={[0, 0.015, 0.545]}>
              {/* Left Eye */}
              <group position={[-0.21, 0.03, 0]}>
                <mesh ref={leftEyeCapsuleRef} material={materials.cyanOptic}>
                  <capsuleGeometry args={[0.06, 0.12, 10, 20]} />
                </mesh>
                <mesh
                  ref={leftEyeHappyRef}
                  position={[0, -0.02, 0]}
                  material={materials.cyanOptic}
                  visible={false}
                >
                  <torusGeometry args={[0.088, 0.031, 12, 24, Math.PI]} />
                </mesh>
              </group>

              {/* Right Eye */}
              <group position={[0.21, 0.03, 0]}>
                <mesh ref={rightEyeCapsuleRef} material={materials.cyanOptic}>
                  <capsuleGeometry args={[0.06, 0.12, 10, 20]} />
                </mesh>
                <mesh
                  ref={rightEyeHappyRef}
                  position={[0, -0.02, 0]}
                  material={materials.cyanOptic}
                  visible={false}
                >
                  <torusGeometry args={[0.088, 0.031, 12, 24, Math.PI]} />
                </mesh>
              </group>

              {/* 5-Bar Glowing Cyan Audio Equalizer / Voice Mouth */}
              <group position={[0, -0.155, 0.004]}>
                {[-0.11, -0.055, 0, 0.055, 0.11].map((xOffset, idx) => (
                  <RoundedBox
                    key={idx}
                    ref={(el) => {
                      equalizerBarRefs.current[idx] = el;
                    }}
                    args={[0.028, 0.075, 0.016]}
                    radius={0.01}
                    smoothness={4}
                    position={[xOffset, 0, 0]}
                    material={materials.cyanOptic}
                    visible={false}
                  />
                ))}
              </group>

              {/* 3-Dot Pulsing Thinking Loader */}
              <group position={[0, -0.155, 0.005]}>
                {[-0.065, 0, 0.065].map((xOffset, idx) => (
                  <mesh
                    key={idx}
                    ref={(el) => {
                      thinkDotRefs.current[idx] = el;
                    }}
                    position={[xOffset, 0, 0]}
                    material={materials.cyanOptic}
                    visible={false}
                  >
                    <sphereGeometry args={[0.02, 12, 12]} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>

        {/* Right Shoulder Group */}
        <group ref={rightShoulderRef} position={[0.635, 0.28, 0]}>
          <mesh material={materials.titanium}>
            <sphereGeometry args={[0.135, 20, 20]} />
          </mesh>
          <mesh position={[0.04, -0.22, 0]} material={materials.ceramic}>
            <capsuleGeometry args={[0.098, 0.24, 10, 20]} />
          </mesh>

          <group ref={rightElbowRef} position={[0.04, -0.44, 0]}>
            <mesh material={materials.titanium}>
              <sphereGeometry args={[0.092, 16, 16]} />
            </mesh>
            <mesh position={[0, -0.2, 0.03]} material={materials.ceramic}>
              <capsuleGeometry args={[0.088, 0.22, 10, 20]} />
            </mesh>
            <group position={[0, -0.4, 0.05]}>
              <RoundedBox
                args={[0.13, 0.12, 0.08]}
                radius={0.04}
                smoothness={6}
                material={materials.titanium}
              />
              <mesh
                position={[-0.075, -0.02, 0.02]}
                rotation={[0, 0, 0.45]}
                material={materials.ceramic}
              >
                <capsuleGeometry args={[0.024, 0.05, 8, 12]} />
              </mesh>
              <mesh position={[-0.028, -0.09, 0]} material={materials.ceramic}>
                <capsuleGeometry args={[0.024, 0.06, 8, 12]} />
              </mesh>
              <mesh position={[0.032, -0.09, 0]} material={materials.ceramic}>
                <capsuleGeometry args={[0.024, 0.06, 8, 12]} />
              </mesh>
            </group>
          </group>
        </group>

        {/* Left Shoulder Group */}
        <group ref={leftShoulderRef} position={[-0.635, 0.28, 0]}>
          <mesh material={materials.titanium}>
            <sphereGeometry args={[0.135, 20, 20]} />
          </mesh>
          <mesh position={[-0.04, -0.22, 0]} material={materials.ceramic}>
            <capsuleGeometry args={[0.098, 0.24, 10, 20]} />
          </mesh>

          <group ref={leftElbowRef} position={[-0.04, -0.44, 0]}>
            <mesh material={materials.titanium}>
              <sphereGeometry args={[0.092, 16, 16]} />
            </mesh>
            <mesh position={[0, -0.2, 0.03]} material={materials.ceramic}>
              <capsuleGeometry args={[0.088, 0.22, 10, 20]} />
            </mesh>
            <group position={[0, -0.4, 0.05]}>
              <RoundedBox
                args={[0.13, 0.12, 0.08]}
                radius={0.04}
                smoothness={6}
                material={materials.titanium}
              />
              <mesh
                position={[0.075, -0.02, 0.02]}
                rotation={[0, 0, -0.45]}
                material={materials.ceramic}
              >
                <capsuleGeometry args={[0.024, 0.05, 8, 12]} />
              </mesh>
              <mesh position={[-0.032, -0.09, 0]} material={materials.ceramic}>
                <capsuleGeometry args={[0.024, 0.06, 8, 12]} />
              </mesh>
              <mesh position={[0.028, -0.09, 0]} material={materials.ceramic}>
                <capsuleGeometry args={[0.024, 0.06, 8, 12]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
