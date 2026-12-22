import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer, Sparkles } from '@react-three/drei';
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

const STAGE_NODES = [
  { angle: 0, radius: 2.35, y: 0.25, color: '#64d2ff' },
  { angle: Math.PI / 3, radius: 2.35, y: -0.25, color: '#8b78ff' },
  { angle: (2 * Math.PI) / 3, radius: 2.35, y: 0.35, color: '#38f2b8' },
  { angle: Math.PI, radius: 2.35, y: -0.2, color: '#64d2ff' },
  { angle: (4 * Math.PI) / 3, radius: 2.35, y: 0.28, color: '#8b78ff' },
  { angle: (5 * Math.PI) / 3, radius: 2.35, y: -0.32, color: '#38f2b8' },
];

const ContinuumAssembly: React.FC = () => {
  const rootRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Group>(null);

  const wireGeo = useMemo(() => new THREE.IcosahedronGeometry(0.92, 1), []);
  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(1.32, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { x, y } = state.pointer;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        x * 0.45 + state.clock.elapsedTime * 0.14,
        dt * 3
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -y * 0.28 + 0.18,
        dt * 3
      );
    }

    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.42;
      innerRef.current.rotation.z += dt * 0.22;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.22;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 0.16;
    }

    if (nodesRef.current) {
      nodesRef.current.rotation.y += dt * 0.24;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.22} floatIntensity={0.45}>
      <group ref={rootRef} scale={1.08}>
        {/* Frosted liquid-glass outer crystal */}
        <mesh geometry={coreGeo}>
          <meshPhysicalMaterial
            color="#a6dcff"
            metalness={0.08}
            roughness={0.06}
            transmission={0.92}
            thickness={1.6}
            ior={1.52}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.6}
            attenuationColor="#3a6bff"
            attenuationDistance={2.2}
          />
        </mesh>

        {/* Inner glowing lattice */}
        <mesh ref={innerRef} geometry={wireGeo}>
          <meshStandardMaterial
            color="#64d2ff"
            emissive="#4cc9f0"
            emissiveIntensity={1.35}
            wireframe
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        {/* Precision titanium orbital rings */}
        <mesh ref={ringARef} rotation={[Math.PI / 2.25, 0.28, 0]}>
          <torusGeometry args={[2.35, 0.018, 24, 128]} />
          <meshStandardMaterial
            color="#c8dcff"
            metalness={0.95}
            roughness={0.14}
            emissive="#4cc9f0"
            emissiveIntensity={0.35}
          />
        </mesh>

        <mesh ref={ringBRef} rotation={[Math.PI / 1.65, -0.58, 0.35]}>
          <torusGeometry args={[1.9, 0.013, 24, 128]} />
          <meshStandardMaterial
            color="#d8ccff"
            metalness={0.95}
            roughness={0.16}
            emissive="#7b61ff"
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Six orbiting DAG stage nodes */}
        <group ref={nodesRef}>
          {STAGE_NODES.map((node, i) => (
            <group
              key={i}
              position={[
                Math.cos(node.angle) * node.radius,
                node.y,
                Math.sin(node.angle) * node.radius,
              ]}
            >
              <mesh>
                <sphereGeometry args={[0.11, 24, 24]} />
                <meshPhysicalMaterial
                  color={node.color}
                  emissive={node.color}
                  emissiveIntensity={1.8}
                  roughness={0.08}
                  metalness={0.2}
                  clearcoat={1}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.2, 16, 16]} />
                <meshBasicMaterial
                  color={node.color}
                  transparent
                  opacity={0.18}
                  depthWrite={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </Float>
  );
};

export const ContinuumCoreScene: React.FC = () => {
  return (
    <SceneErrorBoundary>
      <div className="rc-3d-stage" aria-label="Interactive 3D RepoContinuum core">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.35, 6.2], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 6, 5]} intensity={2.4} color="#dff2ff" />
          <directionalLight position={[-6, -3, -4]} intensity={1.4} color="#7b61ff" />
          <pointLight position={[0, 0, 2]} intensity={1.6} color="#4cc9f0" distance={8} />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="ring"
              intensity={2.2}
              color="#7ee0ff"
              scale={8}
              position={[0, 6, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              color="#a78bfa"
              scale={[10, 3, 1]}
              position={[-6, 2, -2]}
              rotation={[0, Math.PI / 3, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#ffffff"
              scale={[8, 2, 1]}
              position={[6, -1, 4]}
              rotation={[0, -Math.PI / 4, 0]}
            />
          </Environment>

          <ContinuumAssembly />

          <Sparkles
            count={65}
            scale={[7.5, 5.2, 4]}
            size={1.6}
            speed={0.35}
            opacity={0.45}
            color="#9edcff"
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
};

export default ContinuumCoreScene;
