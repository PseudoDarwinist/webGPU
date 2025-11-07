import { useMemo, useEffect } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three/webgpu';
import { createCurvedPlane } from './utils/curvedPlaneGeometry';

/**
 * Individual carousel card with curved geometry and image texture
 * @param {string} imageUrl - URL of the image to display
 * @param {[number, number, number]} position - Position in 3D space [x, y, z]
 * @param {[number, number, number]} rotation - Rotation in radians [x, y, z]
 * @param {number} scale - Scale multiplier
 * @param {number} width - Width of the card
 * @param {number} height - Height of the card
 * @param {number} curveAmount - Amount of backward curve (0-1)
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
    <group position={position} rotation={rotation} scale={scale}>
      {/* Background rounded box for depth */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.02]} />
        <meshStandardMaterial
          color="#1a1a1a"
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>

      {/* Main curved card */}
      <mesh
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
    </group>
  );
}
