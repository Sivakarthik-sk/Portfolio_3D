import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/useSceneStore';
import { useSharedCamera } from './SharedView';

export type DccfCameraPreset = 'isometric' | 'pantograph' | 'topdown';

interface DCCFSimulation3DProps {
  progressRef: React.MutableRefObject<number>;
  cameraPreset: DccfCameraPreset;
  orbitDeltaRef: React.MutableRefObject<{ yaw: number; pitch: number }>;
  isMobile: boolean;
}

const CAMERA_PRESETS: Record<
  DccfCameraPreset,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  isometric: { pos: [5.1, 2.55, 5.4], look: [0.55, 0.38, 0] },
  pantograph: { pos: [3.65, 0.65, 2.15], look: [1.35, -0.1, 0.15] },
  topdown: { pos: [0.95, 6.4, 0.85], look: [0.85, 0, 0] },
};

function createEvBodyGeometry(): THREE.ExtrudeGeometry {
  // Sleek fastback aerodynamic side profile (in XY plane, then rotated around Y)
  const shape = new THREE.Shape();
  shape.moveTo(-2.1, -0.12);
  shape.lineTo(2.05, -0.12);
  shape.quadraticCurveTo(2.22, -0.08, 2.2, 0.08);
  shape.quadraticCurveTo(2.12, 0.28, 1.48, 0.36);
  shape.quadraticCurveTo(0.95, 0.42, 0.52, 0.76);
  shape.quadraticCurveTo(-0.15, 0.88, -1.05, 0.72);
  shape.quadraticCurveTo(-1.75, 0.54, -2.14, 0.28);
  shape.quadraticCurveTo(-2.22, 0.08, -2.1, -0.12);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 5,
    curveSegments: 24,
  });
  geo.center();
  // Rotate so vehicle faces +Z (front nose at +Z, length along Z, width along X)
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createCanopyGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-1.18, 0.26);
  shape.lineTo(0.92, 0.26);
  shape.quadraticCurveTo(0.55, 0.64, -0.08, 0.68);
  shape.quadraticCurveTo(-0.82, 0.66, -1.18, 0.26);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.16,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 18,
  });
  geo.center();
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

export function DCCFSimulation3D({
  progressRef,
  cameraPreset,
  orbitDeltaRef,
  isMobile,
}: DCCFSimulation3DProps) {
  const camera = useSharedCamera();
  const wheelRefs = useRef<(THREE.Group | null)[]>([]);
  const lidarConeRef = useRef<THREE.Mesh>(null);
  const armPivotRef = useRef<THREE.Group>(null);
  const armUpperRef = useRef<THREE.Group>(null);
  const armForeRef = useRef<THREE.Group>(null);
  const rollerShoeRef = useRef<THREE.Group>(null);

  const rfRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const energyPulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sparkRefs = useRef<(THREE.Mesh | null)[]>([]);
  const batteryCellMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const laneStripeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const railSegmentRefs = useRef<(THREE.Group | null)[]>([]);
  const railActiveMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const v2iLedMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

  const evBodyGeo = useMemo(() => createEvBodyGeometry(), []);
  const canopyGeo = useMemo(() => createCanopyGeometry(), []);

  const materials = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({
      color: '#1b2230',
      roughness: 0.24,
      metalness: 0.48,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
    });
    const ceramicTrim = new THREE.MeshPhysicalMaterial({
      color: '#eef1f6',
      roughness: 0.22,
      metalness: 0.1,
      clearcoat: 0.65,
    });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#050811',
      roughness: 0.04,
      metalness: 0.15,
      clearcoat: 1.0,
      reflectivity: 1.0,
    });
    const alloy = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      roughness: 0.25,
      metalness: 0.88,
    });
    const tire = new THREE.MeshStandardMaterial({
      color: '#0f1218',
      roughness: 0.85,
      metalness: 0.08,
    });
    const copperRailDim = new THREE.MeshStandardMaterial({
      color: '#7c4a2d',
      roughness: 0.35,
      metalness: 0.8,
    });
    const cyanGlow = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#38bdf8',
      emissiveIntensity: 2.2,
      toneMapped: false,
    });
    const tailRed = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ef4444',
      emissiveIntensity: 1.8,
      toneMapped: false,
    });
    const roadMat = new THREE.MeshStandardMaterial({
      color: '#0d1017',
      roughness: 0.85,
      metalness: 0.12,
    });
    const curbMat = new THREE.MeshStandardMaterial({
      color: '#1e2430',
      roughness: 0.72,
      metalness: 0.15,
    });
    return {
      body,
      ceramicTrim,
      glass,
      alloy,
      tire,
      copperRailDim,
      cyanGlow,
      tailRed,
      roadMat,
      curbMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      evBodyGeo.dispose();
      canopyGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [canopyGeo, evBodyGeo, materials]);

  const lookVec = useRef(new THREE.Vector3(0.65, 0.15, 0));
  const roadOffsetRef = useRef(0);

  useFrame((state, delta) => {
    if (document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = progressRef.current;
    const isLight = useSceneStore.getState().theme === 'light';

    // Theme adaptation for road & body accent
    materials.roadMat.color.lerp(
      new THREE.Color(isLight ? '#cfd6e2' : '#0d1017'),
      dt * 5,
    );
    materials.curbMat.color.lerp(
      new THREE.Color(isLight ? '#94a3b8' : '#1e2430'),
      dt * 5,
    );
    materials.body.color.lerp(
      new THREE.Color(isLight ? '#232c3d' : '#171d29'),
      dt * 5,
    );

    // 1. Camera preset + subtle drag-to-orbit
    const preset = CAMERA_PRESETS[cameraPreset];
    const yaw = orbitDeltaRef.current.yaw;
    const pitch = orbitDeltaRef.current.pitch;
    const baseVec = new THREE.Vector3(...preset.pos);
    const targetLook = new THREE.Vector3(...preset.look);
    const offset = baseVec.clone().sub(targetLook);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    offset.y = THREE.MathUtils.clamp(offset.y + pitch * 2.2, 0.35, 7.2);
    const goalCam = targetLook.clone().add(offset);

    camera.position.lerp(goalCam, Math.min(1, dt * 5));
    lookVec.current.lerp(targetLook, Math.min(1, dt * 5));
    camera.lookAt(lookVec.current);

    // 2. Highway cruise scrolling (60 km/h simulated)
    const roadSpeed = 7.2;
    roadOffsetRef.current = (roadOffsetRef.current + dt * roadSpeed) % 24;

    // Spin 4 alloy wheels smoothly
    for (const w of wheelRefs.current) {
      if (w) w.rotation.x += dt * 13.5;
    }

    // Roof LiDAR 360° scan cone
    if (lidarConeRef.current) {
      lidarConeRef.current.rotation.y += dt * 3.6;
    }

    // Scroll dashed lane markings infinitely
    for (let i = 0; i < laneStripeRefs.current.length; i++) {
      const stripe = laneStripeRefs.current[i];
      if (!stripe) continue;
      const baseZ = -12 + i * 4.0;
      const z = ((baseZ - roadOffsetRef.current + 14) % 24) - 12;
      stripe.position.z = z;
    }

    // Scroll 5 segmented roadside conductive rail blocks + V2I nodes
    const segSpacing = 4.8;
    const totalLen = segSpacing * 5;
    let activeSegmentIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < 5; i++) {
      const seg = railSegmentRefs.current[i];
      if (!seg) continue;
      const rawZ = i * segSpacing - roadOffsetRef.current;
      const wrappedZ = (((rawZ + totalLen / 2) % totalLen) + totalLen) % totalLen - totalLen / 2;
      seg.position.z = wrappedZ;

      const dist = Math.abs(wrappedZ);
      if (dist < closestDist) {
        closestDist = dist;
        activeSegmentIdx = i;
      }
    }

    // 3. 5-Phase Choreography (0..1)
    // 0.00-0.22 Cruise | 0.22-0.40 V2I Auth | 0.40-0.58 Extend | 0.58-0.85 Charge | 0.85-1.00 Handover/Retract
    const isAuthPhase = p >= 0.2 && p < 0.45;
    const isChargingPhase = p >= 0.56 && p < 0.86;

    let extendT = 0;
    if (p >= 0.4 && p < 0.58) {
      const u = (p - 0.4) / 0.18;
      extendT = u * u * (3 - 2 * u);
    } else if (p >= 0.58 && p < 0.85) {
      extendT = 1;
    } else if (p >= 0.85) {
      const u = Math.min(1, (p - 0.85) / 0.13);
      extendT = 1 - u * u * (3 - 2 * u);
    }

    // Side-extending horizontal pantograph deployment (+X toward roadside rail at x=2.05)
    if (armPivotRef.current && armUpperRef.current && armForeRef.current && rollerShoeRef.current) {
      // Unfold sideways along +X without lifting overhead
      armUpperRef.current.rotation.z = THREE.MathUtils.damp(
        armUpperRef.current.rotation.z,
        THREE.MathUtils.lerp(1.42, 0.22, extendT),
        12,
        dt,
      );
      armForeRef.current.rotation.z = THREE.MathUtils.damp(
        armForeRef.current.rotation.z,
        THREE.MathUtils.lerp(-2.75, -0.44, extendT),
        12,
        dt,
      );
      rollerShoeRef.current.rotation.z = THREE.MathUtils.damp(
        rollerShoeRef.current.rotation.z,
        THREE.MathUtils.lerp(1.33, 0.22, extendT),
        12,
        dt,
      );
    }

    // V2I RF handshake rings
    for (let i = 0; i < rfRingRefs.current.length; i++) {
      const ring = rfRingRefs.current[i];
      if (!ring) continue;
      if (isAuthPhase) {
        const phase = ((t * 1.35 + i * 0.33) % 1);
        ring.visible = true;
        ring.position.set(
          THREE.MathUtils.lerp(2.15, 0.0, phase),
          THREE.MathUtils.lerp(0.55, 0.72, phase),
          0.15,
        );
        ring.scale.setScalar(0.35 + phase * 1.15);
      } else {
        ring.visible = false;
      }
    }

    // Energize ONLY active roadside rail segment during charging; keep segments ahead/behind dim
    for (let i = 0; i < 5; i++) {
      const mat = railActiveMats.current[i];
      const ledMat = v2iLedMats.current[i];
      const isActiveSeg = isChargingPhase && i === activeSegmentIdx;
      const isNextHandover = p >= 0.85 && i === (activeSegmentIdx + 1) % 5;

      if (mat) {
        const targetColor = isActiveSeg
          ? new THREE.Color('#38bdf8')
          : isNextHandover
            ? new THREE.Color('#22c55e')
            : new THREE.Color('#7c4a2d');
        mat.color.lerp(targetColor, dt * 10);
        mat.emissive.lerp(
          isActiveSeg
            ? new THREE.Color('#38bdf8')
            : isNextHandover
              ? new THREE.Color('#22c55e')
              : new THREE.Color('#000000'),
          dt * 10,
        );
        mat.emissiveIntensity = THREE.MathUtils.damp(
          mat.emissiveIntensity,
          isActiveSeg ? 2.4 : isNextHandover ? 1.2 : 0,
          10,
          dt,
        );
      }

      if (ledMat) {
        const ledColor = isActiveSeg
          ? new THREE.Color('#22c55e')
          : isAuthPhase && i === activeSegmentIdx
            ? new THREE.Color('#38bdf8')
            : new THREE.Color('#f59e0b');
        ledMat.color.lerp(ledColor, dt * 8);
        ledMat.emissive.lerp(ledColor, dt * 8);
        ledMat.emissiveIntensity = isActiveSeg ? 2.4 : 1.4;
      }
    }

    // Flowing energy pulses from rail (x=2.05) -> pantograph -> underbody battery cells (x=0)
    for (let i = 0; i < energyPulseRefs.current.length; i++) {
      const pulse = energyPulseRefs.current[i];
      if (!pulse) continue;
      if (isChargingPhase && extendT > 0.9) {
        const u = (t * 1.9 + i * 0.2) % 1;
        pulse.visible = true;
        pulse.position.set(
          THREE.MathUtils.lerp(2.02, 0.0, u),
          THREE.MathUtils.lerp(-0.22, -0.24, u) + Math.sin(u * Math.PI) * 0.12,
          0.15,
        );
        const s = 0.7 + Math.sin(u * Math.PI) * 0.55;
        pulse.scale.setScalar(s);
      } else {
        pulse.visible = false;
      }
    }

    // Subtle roller contact sparks
    const sparkLimit = isMobile ? 2 : sparkRefs.current.length;
    for (let i = 0; i < sparkRefs.current.length; i++) {
      const spark = sparkRefs.current[i];
      if (!spark) continue;
      if (isChargingPhase && extendT > 0.92 && i < sparkLimit) {
        spark.visible = true;
        const jx = Math.sin(t * 28 + i * 2.1) * 0.08;
        const jy = Math.abs(Math.cos(t * 34 + i * 1.7)) * 0.12;
        const jz = Math.cos(t * 24 + i * 3.1) * 0.12;
        spark.position.set(2.02 + jx, -0.18 + jy, 0.15 + jz);
        spark.scale.setScalar(0.5 + Math.abs(Math.sin(t * 40 + i)) * 0.7);
      } else {
        spark.visible = false;
      }
    }

    // Underbody 6 battery cells fill wave (cyan -> emerald as charge accumulates)
    const chargeProgress =
      p < 0.58 ? 0.18 : p < 0.85 ? 0.18 + ((p - 0.58) / 0.27) * 0.82 : 1.0;
    const litCells = Math.ceil(chargeProgress * 6);
    for (let i = 0; i < 6; i++) {
      const cellMat = batteryCellMats.current[i];
      if (!cellMat) continue;
      const isLit = i < litCells;
      const cellColor = isLit
        ? isChargingPhase
          ? new THREE.Color('#22c55e')
          : new THREE.Color('#38bdf8')
        : new THREE.Color('#1e293b');
      cellMat.color.lerp(cellColor, dt * 8);
      cellMat.emissive.lerp(isLit ? cellColor : new THREE.Color('#000000'), dt * 8);
      cellMat.emissiveIntensity = isLit ? (isChargingPhase ? 2.1 : 1.3) : 0;
    }
  });

  const wheelPositions: [number, number, number][] = [
    [-0.78, -0.24, 1.32],
    [0.78, -0.24, 1.32],
    [-0.78, -0.24, -1.32],
    [0.78, -0.24, -1.32],
  ];

  return (
    <group>
      {/* Dedicated lighting for the DCCF simulation View */}
      <ambientLight intensity={0.65} color="#e2e8f0" />
      <directionalLight position={[5, 8, 6]} intensity={1.6} color="#ffffff" />
      <directionalLight position={[-5, 3, -4]} intensity={1.1} color="#38bdf8" />

      {/* Highway Roadbed */}
      <mesh position={[0.4, -0.56, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.roadMat}>
        <planeGeometry args={[12, 32]} />
      </mesh>

      {/* Scrolling Dashed Center Lane Markings */}
      {Array.from({ length: 6 }).map((_, idx) => (
        <mesh
          key={`lane-${idx}`}
          ref={(el) => {
            laneStripeRefs.current[idx] = el;
          }}
          position={[-1.4, -0.545, -12 + idx * 4]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.12, 1.9]} />
          <meshBasicMaterial color="#94a3b8" transparent opacity={0.55} />
        </mesh>
      ))}

      {/* Roadside Concrete Curb */}
      <mesh position={[2.22, -0.44, 0]} material={materials.curbMat}>
        <boxGeometry args={[0.62, 0.24, 32]} />
      </mesh>

      {/* 5 Segmented Conductive Roadside Rail Blocks + V2I Power Nodes */}
      {Array.from({ length: 5 }).map((_, idx) => (
        <group
          key={`rail-seg-${idx}`}
          ref={(el) => {
            railSegmentRefs.current[idx] = el;
          }}
          position={[2.04, -0.26, -9.6 + idx * 4.8]}
        >
          {/* Insulator Base */}
          <mesh position={[0.04, -0.08, 0]} material={materials.curbMat}>
            <boxGeometry args={[0.18, 0.1, 4.1]} />
          </mesh>
          {/* Segmented Conductive Rail Strip */}
          <mesh position={[0.0, 0.02, 0]}>
            <boxGeometry args={[0.11, 0.09, 3.95]} />
            <meshStandardMaterial
              ref={(el) => {
                railActiveMats.current[idx] = el;
              }}
              color="#7c4a2d"
              roughness={0.3}
              metalness={0.82}
            />
          </mesh>
          {/* Roadside V2I Smart Node Pillar */}
          <group position={[0.42, 0.38, 0]}>
            <mesh material={materials.body}>
              <boxGeometry args={[0.14, 0.95, 0.18]} />
            </mesh>
            <mesh position={[-0.075, 0.32, 0]}>
              <boxGeometry args={[0.03, 0.16, 0.12]} />
              <meshStandardMaterial
                ref={(el) => {
                  v2iLedMats.current[idx] = el;
                }}
                color="#f59e0b"
                emissive="#f59e0b"
                emissiveIntensity={1.5}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* V2I Wireless RF Handshake Rings */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={`rf-${idx}`}
          ref={(el) => {
            rfRingRefs.current[idx] = el;
          }}
          rotation={[0, Math.PI / 2, 0]}
          visible={false}
        >
          <torusGeometry args={[0.24, 0.018, 10, 28]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
        </mesh>
      ))}

      {/* Energy Transfer Pulses & Roller Contact Sparks */}
      {[0, 1, 2, 3, 4].map((idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            energyPulseRefs.current[idx] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      ))}

      {[0, 1, 2, 3].map((idx) => (
        <mesh
          key={`spark-${idx}`}
          ref={(el) => {
            sparkRefs.current[idx] = el;
          }}
          visible={false}
        >
          <octahedronGeometry args={[0.04, 0]} />
          <meshBasicMaterial color="#fde047" />
        </mesh>
      ))}

      {/* Sculpted Futuristic Autonomous EV */}
      <group position={[0, 0, 0]}>
        {/* Sculpted Fastback Extruded Body */}
        <mesh geometry={evBodyGeo} position={[0, 0.16, 0]} material={materials.body} />

        {/* Tinted Curved Obsidian Glass Canopy */}
        <mesh geometry={canopyGeo} position={[0, 0.44, -0.08]} material={materials.glass} />

        {/* Ceramic Side Accent Sill */}
        <mesh position={[0, -0.14, 0]} material={materials.ceramicTrim}>
          <boxGeometry args={[1.64, 0.08, 3.65]} />
        </mesh>

        {/* Underbody Translucent Battery Pack Cutout + 6 Segmented Cells */}
        <group position={[0, -0.22, 0]}>
          <mesh material={materials.glass}>
            <boxGeometry args={[1.28, 0.07, 2.3]} />
          </mesh>
          {Array.from({ length: 6 }).map((_, idx) => (
            <mesh key={`cell-${idx}`} position={[0, 0.005, -0.9 + idx * 0.36]}>
              <boxGeometry args={[1.18, 0.055, 0.24]} />
              <meshStandardMaterial
                ref={(el) => {
                  batteryCellMats.current[idx] = el;
                }}
                color="#1e293b"
                roughness={0.25}
              />
            </mesh>
          ))}
        </group>

        {/* Front Cyan/White LED Lightbar */}
        <mesh position={[0, 0.12, 2.22]} material={materials.cyanGlow}>
          <boxGeometry args={[1.38, 0.055, 0.05]} />
        </mesh>

        {/* Rear Red Tail Lightstrip */}
        <mesh position={[0, 0.28, -2.2]} material={materials.tailRed}>
          <boxGeometry args={[1.4, 0.055, 0.05]} />
        </mesh>

        {/* Roof-Mounted Compact LiDAR Dome + 360° Scan Cone */}
        <group position={[0, 0.84, 0.05]}>
          <mesh material={materials.ceramicTrim}>
            <cylinderGeometry args={[0.14, 0.17, 0.09, 24]} />
          </mesh>
          <mesh position={[0, 0.04, 0]} material={materials.cyanGlow}>
            <cylinderGeometry args={[0.125, 0.125, 0.025, 24]} />
          </mesh>
          <mesh ref={lidarConeRef} position={[0, 0.03, 0]}>
            <cylinderGeometry
              args={[0.02, 2.6, 0.02, 24, 1, true, 0, Math.PI / 3]}
            />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* 4 Rotating Alloy-Spoke Wheels */}
        {wheelPositions.map((pos, idx) => (
          <group
            key={`wheel-${idx}`}
            position={pos}
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.tire}>
              <cylinderGeometry args={[0.31, 0.31, 0.24, 24]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.alloy}>
              <cylinderGeometry args={[0.19, 0.19, 0.25, 16]} />
            </mesh>
            {/* Cross spokes for visible spinning rotation */}
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.body}>
              <boxGeometry args={[0.3, 0.26, 0.05]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={materials.body}>
              <boxGeometry args={[0.05, 0.26, 0.3]} />
            </mesh>
          </group>
        ))}

        {/* Side-Mounted Articulated Extending Pantograph Collector Arm (+X right side sill) */}
        <group ref={armPivotRef} position={[0.8, -0.18, 0.15]}>
          {/* Spring-loaded hinged base bracket */}
          <mesh material={materials.alloy}>
            <boxGeometry args={[0.16, 0.12, 0.22]} />
          </mesh>

          {/* Upper linkage arm */}
          <group ref={armUpperRef} rotation={[0, 0, 1.42]}>
            <mesh position={[0.36, 0, 0]} material={materials.ceramicTrim}>
              <boxGeometry args={[0.72, 0.055, 0.09]} />
            </mesh>

            {/* Fore linkage arm */}
            <group ref={armForeRef} position={[0.7, 0, 0]} rotation={[0, 0, -2.75]}>
              <mesh position={[0.32, 0, 0]} material={materials.alloy}>
                <boxGeometry args={[0.64, 0.05, 0.08]} />
              </mesh>

              {/* Graphite Roller Contact Shoe */}
              <group ref={rollerShoeRef} position={[0.62, 0, 0]} rotation={[0, 0, 1.33]}>
                <mesh material={materials.body}>
                  <boxGeometry args={[0.12, 0.08, 0.26]} />
                </mesh>
                <mesh position={[0.05, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.cyanGlow}>
                  <cylinderGeometry args={[0.038, 0.038, 0.22, 14]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
