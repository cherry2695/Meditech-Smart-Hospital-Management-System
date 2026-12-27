import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Environment, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';

function MedicalCross() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.35;
      groupRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.4) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.8}>
      <group ref={groupRef}>
        {/* Vertical Bar */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.75, 2.3, 0.45]} />
          <meshStandardMaterial color="#0c93e7" roughness={0.2} metalness={0.25} />
        </mesh>
        {/* Horizontal Bar */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.75, 0.45]} />
          <meshStandardMaterial color="#1cb0a6" roughness={0.2} metalness={0.25} />
        </mesh>
        {/* Orbiting Pulse Rings */}
        <mesh rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[1.85, 0.04, 16, 64]} />
          <meshStandardMaterial color="#36adf6" emissive="#0c93e7" emissiveIntensity={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.4, 0]}>
          <torusGeometry args={[2.15, 0.03, 16, 64]} />
          <meshStandardMaterial color="#45ccc0" emissive="#1cb0a6" emissiveIntensity={0.3} />
        </mesh>
        {/* Floating Medical Nodes */}
        <mesh position={[1.7, 1.1, 0.4]}>
          <sphereGeometry args={[0.22, 24, 24]} />
          <meshStandardMaterial color="#36adf6" roughness={0.15} metalness={0.2} />
        </mesh>
        <mesh position={[-1.6, -1.0, 0.5]}>
          <sphereGeometry args={[0.18, 24, 24]} />
          <meshStandardMaterial color="#1cb0a6" roughness={0.15} metalness={0.2} />
        </mesh>
        <mesh position={[1.2, -1.4, -0.4]}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshStandardMaterial color="#7cc8fb" roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

class WebGLErrorBoundary extends React.Component<{ children: React.ReactNode; fallback: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const MedicalHero3D: React.FC = () => {
  const fallback = (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-medical-50 to-tealcare-50 rounded-3xl border border-medical-100">
      <div className="text-center p-6">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-medical-500 to-tealcare-500 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
          +
        </div>
        <p className="mt-4 text-sm font-medium text-medical-800">Meditech 3D Care Engine</p>
      </div>
    </div>
  );

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="w-full h-[300px] sm:h-[360px] relative">
        <Canvas camera={{ position: [0, 0, 5.2], fov: 45 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.85} />
          <directionalLight position={[5, 5, 5]} intensity={1.2} />
          <pointLight position={[-4, -3, 3]} intensity={0.7} color="#1cb0a6" />
          <Suspense fallback={null}>
            <MedicalCross />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
