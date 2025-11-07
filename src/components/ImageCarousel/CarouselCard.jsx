import { useMemo, useEffect } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three/webgpu';
import { createCurvedPlane } from './utils/curvedPlaneGeometry';

/**
 * Individual carousel card with curved geometry and image texture
 */
export function CarouselCard({
  imageUrl,
  position,
  rotation,
  scale = 1,
  width = 2,
  height = 2.67, // 3:4 aspect ratio
  curveAmount = 0.3,
}) {
  // Load texture (drei's useTexture handles disposal automatically)
  const texture = useTexture(imageUrl);

  // Create curved geometry (memoized for performance)
  const geometry = useMemo(() => {
    return createCurvedPlane(width, height, curveAmount, 32);
  }, [width, height, curveAmount]);

  // Cleanup geometry on unmount or when dependencies change
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={scale}
      geometry={geometry}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        map={texture}
        roughness={0.15}
        metalness={0.05}
        envMapIntensity={1.0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
