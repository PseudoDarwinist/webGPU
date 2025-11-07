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
  const { rotation, bind } = useDragRotation(0.92, 0.008);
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

  // Calculate card positions and rotations with depth layering
  const cards = useMemo(() => {
    if (images.length === 0) return [];
    const primaryCount = Math.min(images.length, visibleCardCount);
    const allCards = [];

    // Primary layer - main visible cards
    const primaryAngleStep = (Math.PI * 2) / primaryCount;
    images.slice(0, primaryCount).forEach((imageUrl, index) => {
      const angle = index * primaryAngleStep;
      allCards.push({
        imageUrl,
        position: [
          Math.sin(angle) * adjustedRadius,
          0,
          Math.cos(angle) * adjustedRadius,
        ],
        rotation: [0, -angle, 0],
        scale: cardScale * 1.0, // Full scale
        layer: 'primary',
      });
    });

    // Secondary layer - background depth cards (if enough images)
    if (images.length > primaryCount) {
      const secondaryCount = Math.min(images.length - primaryCount, 5);
      const secondaryAngleStep = (Math.PI * 2) / secondaryCount;
      const secondaryRadius = adjustedRadius * 1.4;

      images.slice(primaryCount, primaryCount + secondaryCount).forEach((imageUrl, index) => {
        const angle = index * secondaryAngleStep + primaryAngleStep / 2; // Offset from primary
        allCards.push({
          imageUrl,
          position: [
            Math.sin(angle) * secondaryRadius,
            0,
            Math.cos(angle) * secondaryRadius,
          ],
          rotation: [0, -angle, 0],
          scale: cardScale * 0.7, // Smaller
          layer: 'secondary',
        });
      });
    }

    return allCards;
  }, [images, visibleCardCount, adjustedRadius, cardScale]);

  return (
    <>
      {/* Environment lighting for reflections */}
      <Environment preset="city" />

      {/* Ambient light for base illumination */}
      <ambientLight intensity={0.4} />

      {/* Directional light from front-top for highlights */}
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.2}
        castShadow
      />

      {/* Spot light focused on center for emphasis */}
      <spotLight
        position={[0, 5, 0]}
        angle={0.6}
        penumbra={0.5}
        intensity={0.8}
        castShadow
      />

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
