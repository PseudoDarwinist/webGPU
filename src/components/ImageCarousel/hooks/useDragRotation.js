import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Custom hook for drag-based rotation with momentum
 * Uses refs to track dragging state to avoid stale closures in event handlers
 * @param {number} dampingFactor - How quickly velocity decays (0-1, higher = more friction)
 * @param {number} sensitivity - Rotation speed multiplier
 * @returns {object} { rotation, bind }
 */
export function useDragRotation(dampingFactor = 0.95, sensitivity = 0.01) {
  const isDraggingRef = useRef(false);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const lastPointerXRef = useRef(0);

  const handlePointerDown = (e) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    lastPointerXRef.current = e.touches ? e.touches[0].clientX : e.clientX;
    velocityRef.current = 0; // Stop momentum when user grabs
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const delta = clientX - lastPointerXRef.current;
    const rotationDelta = delta * sensitivity;

    rotationRef.current += rotationDelta;
    velocityRef.current = rotationDelta; // Store velocity for momentum

    lastPointerXRef.current = clientX;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
    // Velocity continues after release for momentum effect
  };

  // Animation loop for smooth momentum
  useFrame(() => {
    if (!isDraggingRef.current && Math.abs(velocityRef.current) > 0.001) {
      // Apply momentum when not dragging
      rotationRef.current += velocityRef.current;
      velocityRef.current *= dampingFactor; // Gradually slow down
    }
  });

  const bind = {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerLeave: handlePointerUp, // Stop dragging if pointer leaves
    onTouchStart: handlePointerDown,
    onTouchMove: handlePointerMove,
    onTouchEnd: handlePointerUp,
  };

  return {
    rotation: rotationRef.current,
    bind,
  };
}
