import * as THREE from 'three/webgpu';

/**
 * Creates a curved plane geometry by displacing vertices backward at the edges
 * @param {number} width - Width of the plane
 * @param {number} height - Height of the plane
 * @param {number} curveAmount - Amount of backward curve (0 = flat, 1 = heavily curved)
 * @param {number} segments - Number of segments for smoothness
 * @returns {THREE.BufferGeometry}
 * @note The caller is responsible for disposing the geometry when no longer needed.
 * Call geometry.dispose() to free GPU memory.
 */
export function createCurvedPlane(width = 2, height = 3, curveAmount = 0.3, segments = 32) {
  const geometry = new THREE.PlaneGeometry(width, height, segments, segments);
  const position = geometry.attributes.position;

  // Apply curvature to vertices
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);

    // Calculate distance from center (0-1)
    const distX = Math.abs(x / (width / 2));
    const distY = Math.abs(y / (height / 2));
    const dist = Math.max(distX, distY);

    // Apply backward displacement based on distance from center
    // Edges are pushed back, center stays forward
    const z = -dist * dist * curveAmount;
    position.setZ(i, z);
  }

  // Mark position attribute as needing update
  position.needsUpdate = true;

  // Recompute normals for proper lighting
  geometry.computeVertexNormals();

  return geometry;
}
