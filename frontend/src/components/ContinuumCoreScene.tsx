import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return <div className="rc-3d-fallback" aria-hidden="true" />;
    }
    return this.props.children;
  }
}

/**
 * Light-mode sculptural pearl-ceramic & brushed-silver continuum knot.
 * Matches the Stitch DESIGN.md palette: layered whites (#FFFFFF / #F8F8FA / #F1F2F6),
 * Deep Graphite Ink (#111827), and Crisp Royal Cobalt (#2563EB).
 */
const ContinuumSculpture: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const knotGeo = useMemo(
    () => new THREE.TorusKnotGeometry(1.12, 0.34, 240, 48, 2, 3),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { x, y } = state.pointer;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        x * 0.42 + t * 0.16,
        dt * 2.6
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -y * 0.24 + 0.14,
        dt * 2.6
      );
    }

    if (knotRef.current) {
      knotRef.current.rotation.z = t * 0.06;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.1;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.22}>
      <group ref={groupRef} scale={0.96}>
        {/* Primary sculpted ceramic-pearl & silver torus knot */}
        <mesh ref={knotRef} geometry={knotGeo}>
          <meshPhysicalMaterial
            color="#f1f3f8"
            metalness={0.28}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.06}
            reflectivity={0.9}
            envMapIntensity={1.35}
          />
        </mesh>

        {/* Precision graphite hairline ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.15, 0.24, 0]}>
          <torusGeometry args={[2.28, 0.011, 20, 180]} />
          <meshStandardMaterial
            color="#111827"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>

        {/* Single crisp Royal Cobalt accent arc */}
        <mesh rotation={[Math.PI / 2.15, 0.24, 0.35]}>
          <torusGeometry args={[2.28, 0.018, 16, 80, Math.PI * 0.42]} />
          <meshStandardMaterial
            color="#2563EB"
            emissive="#2563EB"
            emissiveIntensity={0.85}
            roughness={0.15}
            metalness={0.25}
          />
        </mesh>
      </group>
    </Float>
  );
};

export const ContinuumCoreScene: React.FC = () => {
  return (
    <SceneErrorBoundary>
      <div className="rc-3d-stage" aria-label="Interactive 3D RepoContinuum sculpture">
        <div className="rc-3d-backdrop-glow" aria-hidden="true" />
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.1, 6.2], fov: 36 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            powerPreference: 'high-performance',
          }}
        >
          <ambientLight intensity={0.75} color="#ffffff" />
          <directionalLight position={[6, 6, 5]} intensity={1.8} color="#ffffff" />
          <directionalLight position={[-6, -2, 2]} intensity={1.4} color="#2563EB" />
          <directionalLight position={[0, -4, -3]} intensity={0.8} color="#111827" />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.8}
              color="#ffffff"
              scale={[14, 5, 1]}
              position={[0, 7, 2]}
              rotation={[Math.PI / 2.3, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#2563EB"
              scale={[8, 2.5, 1]}
              position={[-6, -1, 1]}
              rotation={[0, Math.PI / 2.6, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#E5E7EB"
              scale={[10, 4, 1]}
              position={[6, 1, 2]}
              rotation={[0, -Math.PI / 2.6, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.2}
              color="#111827"
              scale={6}
              position={[0, -5, -1]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </Environment>

          <ContinuumSculpture />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
};

export default ContinuumCoreScene;
