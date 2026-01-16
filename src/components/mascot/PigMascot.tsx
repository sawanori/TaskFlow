'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

function Pig() {
  const pigRef = useRef<THREE.Group>(null);

  return (
    <group ref={pigRef}>
      {/* 頭 - 大きな球体 */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#FFC0CB" />
      </mesh>

      {/* 左耳 */}
      <mesh position={[-0.5, 0.8, 0]} rotation={[0, 0, -0.3]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#FFB6C1" />
      </mesh>

      {/* 右耳 */}
      <mesh position={[0.5, 0.8, 0]} rotation={[0, 0, 0.3]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#FFB6C1" />
      </mesh>

      {/* 左目 - 白（CircleGeometry） */}
      <mesh position={[-0.35, 0.2, 0.95]}>
        <circleGeometry args={[0.225, 32]} />
        <meshStandardMaterial color="white" />
      </mesh>

      {/* 左目 - 黒（瞳・CircleGeometry） */}
      <mesh position={[-0.35, 0.2, 0.96]}>
        <circleGeometry args={[0.18, 32]} />
        <meshStandardMaterial color="black" />
      </mesh>

      {/* 右目 - 白（CircleGeometry） */}
      <mesh position={[0.35, 0.2, 0.95]}>
        <circleGeometry args={[0.225, 32]} />
        <meshStandardMaterial color="white" />
      </mesh>

      {/* 右目 - 黒（瞳・CircleGeometry） */}
      <mesh position={[0.35, 0.2, 0.96]}>
        <circleGeometry args={[0.18, 32]} />
        <meshStandardMaterial color="black" />
      </mesh>

      {/* 鼻 - 楕円形 */}
      <mesh position={[0, -0.3, 0.9]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.2, 32]} />
        <meshStandardMaterial color="#FFB6C1" />
      </mesh>

      {/* 左鼻の穴 */}
      <mesh position={[-0.15, -0.3, 1.0]}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial color="#FF69B4" />
      </mesh>

      {/* 右鼻の穴 */}
      <mesh position={[0.15, -0.3, 1.0]}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial color="#FF69B4" />
      </mesh>

      {/* 左ほっぺ */}
      <mesh position={[-0.7, -0.1, 0.5]}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshStandardMaterial color="#FF69B4" opacity={0.6} transparent />
      </mesh>

      {/* 右ほっぺ */}
      <mesh position={[0.7, -0.1, 0.5]}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshStandardMaterial color="#FF69B4" opacity={0.6} transparent />
      </mesh>

      {/* リボン左側 */}
      <mesh position={[-0.35, 0.95, 0.3]} rotation={[0, 0, 0.5]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color="#FF9EC4" />
      </mesh>

      {/* リボン右側 */}
      <mesh position={[0.35, 0.95, 0.3]} rotation={[0, 0, -0.5]}>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial color="#FF9EC4" />
      </mesh>

      {/* リボン中央（結び目） */}
      <mesh position={[0, 0.95, 0.35]}>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color="#FF85B3" />
      </mesh>
    </group>
  );
}

export function PigMascot() {
  return (
    <div style={{ width: '300px', height: '300px' }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <Pig />
        </Float>
        <OrbitControls enableZoom={false} />
      </Canvas>
    </div>
  );
}

export default PigMascot;
