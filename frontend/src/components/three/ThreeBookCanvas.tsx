'use client';

import * as React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useTexture, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface ProceduralBookProps {
  coverUrl: string;
  backCoverUrl?: string;
}

function ProceduralBook({ coverUrl, backCoverUrl }: ProceduralBookProps) {
  const meshRef = React.useRef<THREE.Mesh>(null);
  const textures = useTexture([coverUrl, backCoverUrl || coverUrl]);
  const frontTex = textures[0];
  const backTex = textures[1];

  // Book box dimensions: width = 2.4, height = 3.4, thickness = 0.5
  // BoxGeometry face materials order:
  // 0: right (pages edge)
  // 1: left (spine)
  // 2: top (pages edge)
  // 3: bottom (pages edge)
  // 4: front (+Z, front cover)
  // 5: back (-Z, back cover)

  const pageMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FAF6EE',
        roughness: 0.8,
      }),
    []
  );

  const spineMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1a1815',
        roughness: 0.5,
      }),
    []
  );

  const frontCoverMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: frontTex,
        roughness: 0.35,
        metalness: 0.05,
      }),
    [frontTex]
  );

  const backCoverMaterial = React.useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: backTex,
        roughness: 0.35,
        metalness: 0.05,
      }),
    [backTex]
  );

  const materials = [
    pageMaterial,       // right
    spineMaterial,      // left / spine
    pageMaterial,       // top
    pageMaterial,       // bottom
    frontCoverMaterial, // front
    backCoverMaterial,  // back
  ];

  return (
    <mesh
      ref={meshRef}
      castShadow
      receiveShadow
      rotation={[0.1, -0.4, 0]}
      material={materials}
    >
      <boxGeometry args={[2.4, 3.4, 0.45]} />
    </mesh>
  );
}

function GLBBookModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={1.5} position={[0, -0.5, 0]} />;
}

export function ThreeBookCanvas({
  coverImage,
  backCoverImage,
  model3dUrl,
}: {
  coverImage: string;
  backCoverImage?: string;
  model3dUrl?: string;
}) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 5.2], fov: 45 }}
      style={{ width: '100%', height: '100%', pointerEvents: 'auto' }}
      gl={{ antialias: true, powerPreference: 'default' }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3, -2, -3]} intensity={0.5} />

      <React.Suspense fallback={null}>
        {model3dUrl ? (
          <GLBBookModel url={model3dUrl} />
        ) : (
          <ProceduralBook
            coverUrl={coverImage}
            backCoverUrl={backCoverImage}
          />
        )}
      </React.Suspense>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={(3 * Math.PI) / 4}
        rotateSpeed={0.8}
        autoRotate={true}
        autoRotateSpeed={1.2}
      />
    </Canvas>
  );
}
