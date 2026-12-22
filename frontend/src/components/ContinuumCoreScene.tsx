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
 * High-poly liquid-obsidian & anodized-titanium continuum sculpture.
 * Lit exclusively with pure studio white softboxes and warm signal amber (#ff6b2b)
 * rim lightformers — matching the strict 3-color palette (#050507, #f4f4f6, #ff6b2b).
 */
const ContinuumSculpture: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const knotGeo = useMemo(
    () => new THREE.TorusKnotGeometry(1.16, 0.34, 240, 48, 2, 3),
    []
  );
  const wireGeo = useMemo(
    () => new THREE.TorusKnotGeometry(1.19, 0.345, 96, 14, 2, 3),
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
        -y * 0.24 + 0.12,
        dt * 2.6
      );
    }

    if (knotRef.current) {
      knotRef.current.rotation.z = t * 0.06;
    }

    if (innerRef.current) {
      innerRef.current.rotation.z = t * 0.06;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.1;
    }
  });

  return (
    <Float speed={1.25} rotationIntensity={0.14} floatIntensity={0.28}>
      <group ref={groupRef} scale={0.96}>
        {/* Primary sculpted liquid-obsidian titanium torus knot */}
        <mesh ref={knotRef} geometry={knotGeo}>
          <meshPhysicalMaterial
            color="#151518"
            metalness={0.96}
            roughness={0.13}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={1}
            envMapIntensity={2.1}
          />
        </mesh>

        {/* Ultra-fine amber contour wireframe gliding over the form */}
        <mesh ref={innerRef} geometry={wireGeo}>
          <meshBasicMaterial
            color="#ff6b2b"
            wireframe
            transparent
            opacity={0.08}
            depthWrite={false}
          />
        </mesh>

        {/* Razor-thin machined titanium horizon ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.15, 0.24, 0]}>
          <torusGeometry args={[2.32, 0.009, 20, 180]} />
          <meshStandardMaterial
            color="#f4f4f6"
            metalness={1}
            roughness={0.1}
            envMapIntensity={1.8}
          />
        </mesh>

        {/* Subtle amber accent arc */}
        <mesh rotation={[Math.PI / 2.15, 0.24, 0.4]}>
          <torusGeometry args={[2.32, 0.014, 16, 80, Math.PI * 0.36]} />
          <meshStandardMaterial
            color="#ff6b2b"
            emissive="#ff6b2b"
            emissiveIntensity={2.2}
            toneMapped={false}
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
            toneMappingExposure: 1.15,
            powerPreference: 'high-performance',
          }}
        >
          <ambientLight intensity={0.22} color="#f4f4f6" />
          <directionalLight position={[6, 5, 5]} intensity={2.6} color="#ffffff" />
          <directionalLight position={[-6, -2, -3]} intensity={1.8} color="#ff6b2b" />

          <Environment resolution={512} frames={1}>
            {/* Overhead pure white studio softbox */}
            <Lightformer
              form="rect"
              intensity={4.2}
              color="#f4f4f6"
              scale={[14, 4, 1]}
              position={[0, 7, 2]}
              rotation={[Math.PI / 2.4, 0, 0]}
            />
            {/* Key side strip */}
            <Lightformer
              form="rect"
              intensity={3.0}
              color="#f4f4f6"
              scale={[2.5, 12, 1]}
              position={[7, 1, 3]}
              rotation={[0, -Math.PI / 2.5, 0]}
            />
            {/* Warm signal amber rim blade */}
            <Lightformer
              form="rect"
              intensity={5.0}
              color="#ff6b2b"
              scale={[10, 2.2, 1]}
              position={[-6, -1.5, -2]}
              rotation={[0, Math.PI / 2.8, 0]}
            />
            {/* Subtle lower amber bounce */}
            <Lightformer
              form="ring"
              intensity={2.4}
              color="#ff6b2b"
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
