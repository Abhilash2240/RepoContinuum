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
 * Iridescent pearl-glass continuum knot inside a luminous studio chamber.
 * Catches electric iris (#635BFF), sunlit coral (#FF6B6B), and glacier mint (#00C2A8)
 * reflections against a soft light porcelain stage.
 */
const IridescentSculpture: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  const knotGeo = useMemo(
    () => new THREE.TorusKnotGeometry(1.1, 0.36, 256, 56, 2, 3),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { x, y } = state.pointer;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        x * 0.45 + t * 0.18,
        dt * 2.8
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -y * 0.25 + 0.15,
        dt * 2.8
      );
    }

    if (knotRef.current) {
      knotRef.current.rotation.z = t * 0.07;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.12;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.z = t * 0.08;
    }
  });

  return (
    <Float speed={1.35} rotationIntensity={0.14} floatIntensity={0.28}>
      <group ref={groupRef} scale={0.98}>
        {/* Primary iridescent pearl-glass sculpture */}
        <mesh ref={knotRef} geometry={knotGeo}>
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.12}
            roughness={0.08}
            transmission={0.62}
            thickness={1.4}
            ior={1.48}
            iridescence={1}
            iridescenceIOR={1.35}
            iridescenceThicknessRange={[180, 620]}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMapIntensity={1.6}
          />
        </mesh>

        {/* Fine iridescent satin rings */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.26, 0]}>
          <torusGeometry args={[2.24, 0.015, 24, 180]} />
          <meshStandardMaterial
            color="#635BFF"
            emissive="#635BFF"
            emissiveIntensity={0.45}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>

        <mesh ref={ringBRef} rotation={[Math.PI / 1.7, -0.45, 0.2]}>
          <torusGeometry args={[1.95, 0.011, 20, 160, Math.PI * 1.1]} />
          <meshStandardMaterial
            color="#FF6B6B"
            emissive="#FF6B6B"
            emissiveIntensity={0.45}
            metalness={0.4}
            roughness={0.22}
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
            toneMappingExposure: 1.08,
            powerPreference: 'high-performance',
          }}
        >
          <ambientLight intensity={0.95} color="#ffffff" />
          <directionalLight position={[6, 6, 5]} intensity={1.9} color="#ffffff" />
          <directionalLight position={[-6, 1, 3]} intensity={1.6} color="#635BFF" />
          <directionalLight position={[5, -3, 2]} intensity={1.4} color="#FF6B6B" />
          <pointLight position={[0, -3, 2]} intensity={1.2} color="#00C2A8" distance={9} />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.0}
              color="#ffffff"
              scale={[14, 5, 1]}
              position={[0, 7, 2]}
              rotation={[Math.PI / 2.3, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={3.4}
              color="#635BFF"
              scale={[10, 4, 1]}
              position={[-6, 2, 1]}
              rotation={[0, Math.PI / 2.6, 0]}
            />
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#FF6B6B"
              scale={[10, 3.5, 1]}
              position={[6, -1, 2]}
              rotation={[0, -Math.PI / 2.6, 0]}
            />
            <Lightformer
              form="ring"
              intensity={2.6}
              color="#00C2A8"
              scale={7}
              position={[0, -5, 1]}
              rotation={[-Math.PI / 2, 0, 0]}
            />
          </Environment>

          <IridescentSculpture />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
};

export default ContinuumCoreScene;
