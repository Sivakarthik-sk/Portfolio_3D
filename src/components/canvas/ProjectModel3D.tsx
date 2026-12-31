import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectModelType } from '../../data/portfolio';

interface ProjectModel3DProps {
  modelType: ProjectModelType;
  accentColor: string;
  hovered?: boolean;
  indexNumber?: number;
}

export function ProjectModel3D({
  modelType,
  accentColor,
  hovered = false,
  indexNumber = 1,
}: ProjectModel3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const subRefA = useRef<THREE.Group>(null);
  const subRefB = useRef<THREE.Group>(null);
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const spotLightRef = useRef<THREE.PointLight>(null);

  const colors = useMemo(() => {
    const accent = new THREE.Color(accentColor);
    const warm = new THREE.Color('#fde68a');
    return { accent, warm };
  }, [accentColor]);

  useFrame((state, delta) => {
    if (document.hidden) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (rootRef.current) {
      const speed = hovered ? 1.35 : 0.45;
      rootRef.current.rotation.y += dt * speed;
      rootRef.current.position.y = Math.sin(t * 2 + indexNumber) * 0.06;
    }

    if (spotLightRef.current) {
      spotLightRef.current.intensity = THREE.MathUtils.damp(
        spotLightRef.current.intensity,
        hovered ? 2.4 : 1.1,
        6,
        dt,
      );
      spotLightRef.current.color.lerp(hovered ? colors.warm : colors.accent, dt * 5);
    }

    // Signature micro-animations per model family
    if (subRefA.current) {
      if (modelType === 'dccf_ev') {
        // Side-extending pantograph arm reaches out smoothly on hover
        const targetExtend = hovered ? 0.52 : 0.16 + Math.sin(t * 1.8) * 0.1;
        subRefA.current.position.x = THREE.MathUtils.damp(
          subRefA.current.position.x,
          0.45 + targetExtend,
          8,
          dt,
        );
      } else if (modelType === 'robocon_bot') {
        subRefA.current.rotation.x = THREE.MathUtils.damp(
          subRefA.current.rotation.x,
          hovered ? -0.55 + Math.sin(t * 5) * 0.2 : -0.18,
          8,
          dt,
        );
      } else {
        subRefA.current.rotation.y += dt * (hovered ? 2.2 : 0.8);
        subRefA.current.rotation.z = Math.sin(t * 2.2) * 0.18;
      }
    }

    if (subRefB.current) {
      subRefB.current.rotation.x += dt * (hovered ? 1.8 : 0.6);
      subRefB.current.rotation.y -= dt * (hovered ? 1.4 : 0.5);
    }

    if (pulseMeshRef.current) {
      const s = hovered ? 1.15 + Math.sin(t * 6) * 0.18 : 1 + Math.sin(t * 2.5) * 0.08;
      pulseMeshRef.current.scale.setScalar(s);
    }
  });

  const renderCoreModel = () => {
    switch (modelType) {
      case 'dccf_ev':
        return (
          <group>
            {/* Mini Sculpted EV */}
            <mesh position={[-0.18, 0.05, 0]}>
              <boxGeometry args={[0.78, 0.34, 1.55]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[-0.18, 0.28, -0.05]}>
              <boxGeometry args={[0.64, 0.2, 0.85]} />
              <meshStandardMaterial color="#090d16" metalness={0.2} roughness={0.08} />
            </mesh>
            {/* Extending Side Pantograph Arm */}
            <group ref={subRefA} position={[0.55, -0.08, 0]}>
              <mesh>
                <boxGeometry args={[0.55, 0.06, 0.1]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.2} />
              </mesh>
              <mesh position={[0.28, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.24, 12]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
              </mesh>
            </group>
            {/* Roadside Conductive Rail Segment */}
            <mesh position={[0.92, -0.14, 0]}>
              <boxGeometry args={[0.14, 0.1, 1.9]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
            </mesh>
          </group>
        );

      case 'vru_graph':
        return (
          <group>
            {/* Crosswalk base */}
            <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.9, 1.4]} />
              <meshStandardMaterial color="#1e293b" roughness={0.8} />
            </mesh>
            {[-0.45, 0, 0.45].map((z, i) => (
              <mesh key={i} position={[0, -0.43, z]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.5, 0.18]} />
                <meshBasicMaterial color="#e2e8f0" transparent opacity={0.5} />
              </mesh>
            ))}
            {/* Pedestrian Node Cluster + Spatiotemporal Edges */}
            <group ref={subRefA}>
              {[
                [-0.4, 0.1, 0.25],
                [0.15, 0.2, -0.2],
                [0.45, 0.08, 0.3],
                [-0.1, 0.35, 0.05],
              ].map((p, idx) => (
                <mesh key={idx} position={p as [number, number, number]}>
                  <sphereGeometry args={[0.13, 16, 16]} />
                  <meshStandardMaterial
                    color={idx === 3 ? '#38bdf8' : accentColor}
                    emissive={accentColor}
                    emissiveIntensity={1.3}
                  />
                </mesh>
              ))}
              <mesh ref={pulseMeshRef} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.58, 0.025, 10, 32]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.5} />
              </mesh>
            </group>
          </group>
        );

      case 'av_trajectory':
        return (
          <group>
            <mesh position={[0, -0.1, -0.45]}>
              <boxGeometry args={[0.62, 0.28, 1.05]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.25} />
            </mesh>
            {/* Color-coded probability trajectory ribbons (green -> amber -> red) */}
            {[
              { x: 0, color: '#22c55e', rot: 0 },
              { x: -0.32, color: '#f59e0b', rot: 0.28 },
              { x: 0.35, color: '#ef4444', rot: -0.34 },
            ].map((lane, i) => (
              <mesh
                key={i}
                position={[lane.x, -0.18, 0.55]}
                rotation={[0, lane.rot, 0]}
              >
                <boxGeometry args={[0.14, 0.04, 1.15]} />
                <meshStandardMaterial color={lane.color} emissive={lane.color} emissiveIntensity={1.5} />
              </mesh>
            ))}
            <group ref={subRefA}>
              <mesh position={[0, 0.25, 0.65]} ref={pulseMeshRef}>
                <octahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.6} />
              </mesh>
            </group>
          </group>
        );

      case 'agentos_mara':
        return (
          <group>
            {/* Layered Holographic Memory Cube */}
            <mesh ref={pulseMeshRef}>
              <boxGeometry args={[0.68, 0.68, 0.68]} />
              <meshStandardMaterial color={accentColor} wireframe emissive={accentColor} emissiveIntensity={1.2} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.3, 0]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.2} />
            </mesh>
            {/* Orbiting Disaster Sensors / Drones */}
            <group ref={subRefA}>
              {[0, 1, 2].map((i) => {
                const a = (i * Math.PI * 2) / 3;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.82, Math.sin(a * 2) * 0.18, Math.sin(a) * 0.82]}>
                    <sphereGeometry args={[0.1, 12, 12]} />
                    <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
                  </mesh>
                );
              })}
            </group>
          </group>
        );

      case 'cyberswarm_mtd':
        return (
          <group>
            {/* Hexagonal Edge Shield Core */}
            <mesh ref={pulseMeshRef}>
              <icosahedronGeometry args={[0.52, 0]} />
              <meshStandardMaterial color={accentColor} wireframe emissive={accentColor} emissiveIntensity={1.3} />
            </mesh>
            <group ref={subRefA}>
              {Array.from({ length: 6 }).map((_, i) => {
                const a = (i * Math.PI * 2) / 6;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85]}>
                    <boxGeometry args={[0.16, 0.16, 0.16]} />
                    <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={1.4} />
                  </mesh>
                );
              })}
            </group>
          </group>
        );

      case 'robocon_bot':
        return (
          <group>
            {/* Wheeled Competition Chassis */}
            <mesh position={[0, -0.12, 0]}>
              <boxGeometry args={[0.92, 0.22, 1.02]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.25} metalness={0.2} />
            </mesh>
            {/* Raspberry Pi 5 Board Silhouette */}
            <mesh position={[0, 0.04, -0.1]}>
              <boxGeometry args={[0.52, 0.06, 0.36]} />
              <meshStandardMaterial color="#16a34a" roughness={0.4} metalness={0.3} />
            </mesh>
            {/* Camera Turret */}
            <mesh position={[0, 0.24, 0.24]}>
              <boxGeometry args={[0.24, 0.18, 0.2]} />
              <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Rotating Ball-Handling Arm */}
            <group ref={subRefA} position={[0, 0.12, 0.45]}>
              <mesh position={[0, 0.18, 0.18]}>
                <boxGeometry args={[0.12, 0.45, 0.1]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
              </mesh>
              <mesh position={[0, 0.4, 0.25]}>
                <sphereGeometry args={[0.14, 14, 14]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.3} />
              </mesh>
            </group>
            {/* RPR-220 Glowing Line-Sensor Bar */}
            <mesh position={[0, -0.22, 0.52]}>
              <boxGeometry args={[0.72, 0.05, 0.08]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.8} />
            </mesh>
          </group>
        );

      case 'yolo_iruvd':
        return (
          <group>
            <mesh position={[-0.25, -0.15, 0]}>
              <boxGeometry args={[0.45, 0.26, 0.8]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh position={[0.35, -0.18, 0.2]}>
              <boxGeometry args={[0.28, 0.22, 0.45]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
            <group ref={subRefA}>
              <mesh position={[-0.25, -0.15, 0]}>
                <boxGeometry args={[0.56, 0.38, 0.92]} />
                <meshBasicMaterial color="#38bdf8" wireframe />
              </mesh>
              <mesh position={[0.35, -0.18, 0.2]}>
                <boxGeometry args={[0.38, 0.34, 0.56]} />
                <meshBasicMaterial color="#22c55e" wireframe />
              </mesh>
            </group>
          </group>
        );

      case 'sentinel_x':
      case 'ai_cyber_def':
        return (
          <group>
            <mesh ref={pulseMeshRef}>
              <octahedronGeometry args={[0.46, 0]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.4} />
            </mesh>
            <group ref={subRefA}>
              {[0, 1, 2, 3].map((i) => {
                const a = (i * Math.PI) / 2;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.82, 0, Math.sin(a) * 0.82]}>
                    <sphereGeometry args={[0.12, 14, 14]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.5} />
                  </mesh>
                );
              })}
            </group>
          </group>
        );

      case 'physical_ai':
        return (
          <group>
            <mesh ref={pulseMeshRef} position={[-0.28, 0.15, 0]}>
              <sphereGeometry args={[0.34, 20, 20]} />
              <meshStandardMaterial color={accentColor} wireframe emissive={accentColor} emissiveIntensity={1.1} />
            </mesh>
            <group ref={subRefA} position={[0.32, -0.25, 0]}>
              <mesh position={[0, 0.25, 0]}>
                <cylinderGeometry args={[0.07, 0.09, 0.5, 14]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.6} />
              </mesh>
              <mesh position={[0.16, 0.52, 0]} rotation={[0, 0, -0.65]}>
                <cylinderGeometry args={[0.055, 0.07, 0.45, 14]} />
                <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={0.8} />
              </mesh>
            </group>
          </group>
        );

      case 'viasat_kasat':
        return (
          <group>
            {/* Orbital Dish Satellite */}
            <group position={[0, 0.25, 0]} rotation={[0.45, 0, -0.35]}>
              <mesh>
                <coneGeometry args={[0.48, 0.26, 24, 1, true]} />
                <meshStandardMaterial color="#e2e8f0" side={THREE.DoubleSide} metalness={0.7} />
              </mesh>
              <mesh position={[-0.65, 0, 0]}>
                <boxGeometry args={[0.55, 0.03, 0.26]} />
                <meshStandardMaterial color="#38bdf8" />
              </mesh>
              <mesh position={[0.65, 0, 0]}>
                <boxGeometry args={[0.55, 0.03, 0.26]} />
                <meshStandardMaterial color="#38bdf8" />
              </mesh>
            </group>
            {/* Pulsing Red/Cyan Alert Arc */}
            <mesh ref={pulseMeshRef} position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.52, 0.03, 10, 28]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
            </mesh>
          </group>
        );

      case 'gnn_cyber':
        return (
          <group ref={subRefA}>
            {[
              [0, 0, 0, '#f43f5e'],
              [-0.55, 0.35, 0.2, '#38bdf8'],
              [0.55, 0.3, -0.25, '#38bdf8'],
              [0.2, -0.45, 0.35, '#f43f5e'],
              [-0.35, -0.35, -0.35, '#818cf8'],
            ].map(([x, y, z, c], i) => (
              <mesh key={i} position={[x as number, y as number, z as number]}>
                <sphereGeometry args={[0.14, 16, 16]} />
                <meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={1.3} />
              </mesh>
            ))}
          </group>
        );

      case 'deepfake':
        return (
          <group>
            <mesh>
              <sphereGeometry args={[0.45, 18, 18, 0, Math.PI]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.25} />
            </mesh>
            <mesh rotation={[0, Math.PI, 0]}>
              <sphereGeometry args={[0.45, 14, 14, 0, Math.PI]} />
              <meshBasicMaterial color={accentColor} wireframe />
            </mesh>
            <mesh ref={pulseMeshRef}>
              <boxGeometry args={[1.15, 0.03, 1.15]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.8} />
            </mesh>
          </group>
        );

      case 'misinfo':
        return (
          <group>
            <mesh ref={pulseMeshRef}>
              <coneGeometry args={[0.42, 0.78, 4]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
            </mesh>
            <group ref={subRefA}>
              <mesh rotation={[Math.PI / 3, 0, 0]}>
                <torusGeometry args={[0.72, 0.03, 10, 32]} />
                <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={1.3} />
              </mesh>
            </group>
          </group>
        );

      case 'ecogram':
        return (
          <group>
            {/* Topographic Village Disk (Palakkuruchi Eco Map) */}
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.88, 0.96, 0.14, 28]} />
              <meshStandardMaterial color="#166534" roughness={0.7} />
            </mesh>
            <mesh position={[-0.25, -0.1, -0.15]}>
              <coneGeometry args={[0.28, 0.25, 12]} />
              <meshStandardMaterial color="#22c55e" />
            </mesh>
            {/* Solar / Water / Agri Pins */}
            {[
              [0.32, 0.05, 0.15, '#38bdf8'],
              [-0.1, 0.12, 0.35, '#eab308'],
              [0.15, 0.08, -0.32, '#4ade80'],
            ].map(([x, y, z, col], i) => (
              <mesh key={i} position={[x as number, y as number, z as number]}>
                <sphereGeometry args={[0.09, 12, 12]} />
                <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={1.4} />
              </mesh>
            ))}
          </group>
        );

      default: {
        // Parametric miniature generator for Catalog Concepts (16-38)
        const variant = indexNumber % 5;
        return (
          <group>
            <mesh ref={pulseMeshRef}>
              {variant === 0 ? (
                <torusKnotGeometry args={[0.36, 0.1, 64, 10]} />
              ) : variant === 1 ? (
                <dodecahedronGeometry args={[0.48, 0]} />
              ) : variant === 2 ? (
                <octahedronGeometry args={[0.52, 1]} />
              ) : variant === 3 ? (
                <cylinderGeometry args={[0.42, 0.42, 0.62, 6]} />
              ) : (
                <icosahedronGeometry args={[0.48, 0]} />
              )}
              <meshStandardMaterial
                color={accentColor}
                wireframe={indexNumber % 2 === 0}
                emissive={accentColor}
                emissiveIntensity={hovered ? 1.5 : 0.9}
                roughness={0.25}
                metalness={0.4}
              />
            </mesh>
            <group ref={subRefA}>
              {[0, 1, 2].map((i) => {
                const a = (i * Math.PI * 2) / 3;
                return (
                  <mesh key={i} position={[Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78]}>
                    <sphereGeometry args={[0.085, 10, 10]} />
                    <meshStandardMaterial color="#e2e8f0" emissive={accentColor} emissiveIntensity={0.8} />
                  </mesh>
                );
              })}
            </group>
            <group ref={subRefB}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.78, 0.018, 8, 28]} />
                <meshBasicMaterial color={accentColor} transparent opacity={0.55} />
              </mesh>
            </group>
          </group>
        );
      }
    }
  };

  return (
    <group>
      <ambientLight intensity={0.75} color="#f8fafc" />
      <directionalLight position={[4, 6, 5]} intensity={1.3} color="#ffffff" />
      <pointLight
        ref={spotLightRef}
        position={[-2.5, 2.2, 2.5]}
        intensity={1.1}
        color={accentColor}
      />
      <group ref={rootRef}>{renderCoreModel()}</group>
    </group>
  );
}
