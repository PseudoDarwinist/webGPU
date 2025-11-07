import { useRef, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { useDragRotation } from './hooks/useDragRotation';
import { CarouselCard } from './CarouselCard';

/**
 * Premium 3D image carousel with curved cards
 * @param {string[]} images - Array of image URLs
 * @param {number} radius - Radius of the carousel circle
 * @param {number} cardWidth - Width of each card
 * @param {number} cardHeight - Height of each card
 * @param {number} curveAmount - Amount of card curvature
 */
export function ImageCarousel({
  images = [],
  radius = 8,
  cardWidth = 2,
  cardHeight = 2.67,
  curveAmount = 0.3,
}) {
  const groupRef = useRef(); // Reserved for future use (e.g., imperative animations)
  const { rotation, bind } = useDragRotation(0.95, 0.01);
  const { viewport } = useThree();

  // Responsive adjustments based on viewport
  const { adjustedRadius, visibleCardCount, cardScale } = useMemo(() => {
    const isMobile = viewport.width < 5;
    return {
      adjustedRadius: isMobile ? 4 : radius,
      visibleCardCount: isMobile ? 5 : 7,
      cardScale: isMobile ? 0.8 : 1.0,
    };
  }, [viewport.width, radius]);

  // Calculate card positions and rotations
  const cards = useMemo(() => {
    if (images.length === 0) return [];
    const cardCount = Math.min(images.length, visibleCardCount);
    const angleStep = (Math.PI * 2) / cardCount;

    return images.slice(0, cardCount).map((imageUrl, index) => {
      const angle = index * angleStep;

      return {
        imageUrl,
        position: [
          Math.sin(angle) * adjustedRadius,
          0,
          Math.cos(angle) * adjustedRadius,
        ],
        rotation: [0, -angle, 0], // Face toward center
        scale: cardScale,
      };
    });
  }, [images, visibleCardCount, adjustedRadius, cardScale]);

  return (
    <>
      {/* Environment lighting for reflections */}
      <Environment preset="city" />

      {/* Carousel group with drag interaction */}
      <group
        ref={groupRef}
        rotation={[0, rotation, 0]}
        {...bind}
      >
        {cards.map((card, index) => (
          <CarouselCard
            key={`card-${index}-${card.imageUrl}`}
            imageUrl={card.imageUrl}
            position={card.position}
            rotation={card.rotation}
            scale={card.scale}
            width={cardWidth}
            height={cardHeight}
            curveAmount={curveAmount}
          />
        ))}
      </group>
    </>
  );
}
