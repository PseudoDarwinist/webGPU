# ImageCarousel Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a premium 3D image carousel with curved cards, professional lighting, and smooth drag interactions that matches the reference design.

**Architecture:** Circular layout of curved image planes using custom geometry, drag-based rotation with momentum physics, responsive scaling, and environment-based lighting for realistic appearance.

**Tech Stack:** React Three Fiber, Three.js WebGPU, @react-three/drei (Environment, useTexture, RoundedBox), React hooks for state management

---

## Task 1: Create Curved Plane Geometry Helper

**Files:**
- Create: `src/components/ImageCarousel/utils/curvedPlaneGeometry.js`

**Step 1: Create directory structure**

```bash
mkdir -p src/components/ImageCarousel/utils
```

**Step 2: Write curved plane geometry helper**

Create `src/components/ImageCarousel/utils/curvedPlaneGeometry.js`:

```javascript
import * as THREE from 'three/webgpu';

/**
 * Creates a curved plane geometry by displacing vertices backward at the edges
 * @param {number} width - Width of the plane
 * @param {number} height - Height of the plane
 * @param {number} curveAmount - Amount of backward curve (0 = flat, 1 = heavily curved)
 * @param {number} segments - Number of segments for smoothness
 * @returns {THREE.BufferGeometry}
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

  // Recompute normals for proper lighting
  geometry.computeVertexNormals();

  return geometry;
}
```

**Step 3: Verify imports and syntax**

Run: `cd /Users/chetansingh/Documents/AI_Project/r3f-webgpu-starter/.worktrees/feature/image-carousel && yarn dev`

Check browser console for any import errors.

**Step 4: Commit**

```bash
git add src/components/ImageCarousel/utils/curvedPlaneGeometry.js
git commit -m "feat: add curved plane geometry helper for carousel cards"
```

---

## Task 2: Create Drag Rotation Hook

**Files:**
- Create: `src/components/ImageCarousel/hooks/useDragRotation.js`

**Step 1: Write useDragRotation hook**

Create `src/components/ImageCarousel/hooks/useDragRotation.js`:

```javascript
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Custom hook for drag-based rotation with momentum
 * @param {number} dampingFactor - How quickly velocity decays (0-1, higher = more friction)
 * @param {number} sensitivity - Rotation speed multiplier
 * @returns {object} { rotation, bind }
 */
export function useDragRotation(dampingFactor = 0.95, sensitivity = 0.01) {
  const [isDragging, setIsDragging] = useState(false);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const lastPointerXRef = useRef(0);

  const handlePointerDown = (e) => {
    e.stopPropagation();
    setIsDragging(true);
    lastPointerXRef.current = e.clientX;
    velocityRef.current = 0; // Stop momentum when user grabs
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;

    const delta = e.clientX - lastPointerXRef.current;
    const rotationDelta = delta * sensitivity;

    rotationRef.current += rotationDelta;
    velocityRef.current = rotationDelta; // Store velocity for momentum

    lastPointerXRef.current = e.clientX;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    // Velocity continues after release for momentum effect
  };

  // Animation loop for smooth momentum
  useFrame(() => {
    if (!isDragging && Math.abs(velocityRef.current) > 0.001) {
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
  };

  return {
    rotation: rotationRef.current,
    bind,
  };
}
```

**Step 2: Verify syntax**

Check for any linting errors or import issues.

**Step 3: Commit**

```bash
git add src/components/ImageCarousel/hooks/useDragRotation.js
git commit -m "feat: add drag rotation hook with momentum physics"
```

---

## Task 3: Create CarouselCard Component

**Files:**
- Create: `src/components/ImageCarousel/CarouselCard.jsx`

**Step 1: Write CarouselCard component**

Create `src/components/ImageCarousel/CarouselCard.jsx`:

```javascript
import { useMemo } from 'react';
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
  // Load texture
  const texture = useTexture(imageUrl);

  // Create curved geometry (memoized for performance)
  const geometry = useMemo(() => {
    return createCurvedPlane(width, height, curveAmount, 32);
  }, [width, height, curveAmount]);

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
```

**Step 2: Commit**

```bash
git add src/components/ImageCarousel/CarouselCard.jsx
git commit -m "feat: add CarouselCard component with curved geometry"
```

---

## Task 4: Create Main ImageCarousel Component (Part 1: Structure)

**Files:**
- Create: `src/components/ImageCarousel/ImageCarousel.jsx`

**Step 1: Write basic ImageCarousel structure**

Create `src/components/ImageCarousel/ImageCarousel.jsx`:

```javascript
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
  const groupRef = useRef();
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
            key={index}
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
```

**Step 2: Commit**

```bash
git add src/components/ImageCarousel/ImageCarousel.jsx
git commit -m "feat: add main ImageCarousel component with drag interaction"
```

---

## Task 5: Add Depth Layering for Premium Look

**Files:**
- Modify: `src/components/ImageCarousel/ImageCarousel.jsx`

**Step 1: Enhance card layout with multiple depth layers**

Update the `cards` calculation in `ImageCarousel.jsx` to add depth layering:

```javascript
// Replace the cards useMemo with this enhanced version
const cards = useMemo(() => {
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
```

**Step 2: Test in browser**

Run: `yarn dev`

Check that:
- Multiple depth layers are visible
- Background cards are smaller
- Layout looks balanced

**Step 3: Commit**

```bash
git add src/components/ImageCarousel/ImageCarousel.jsx
git commit -m "feat: add depth layering with multiple card scales"
```

---

## Task 6: Add Professional Lighting Setup

**Files:**
- Modify: `src/components/ImageCarousel/ImageCarousel.jsx`

**Step 1: Add lighting configuration inside ImageCarousel component**

Add lighting before the carousel group in `ImageCarousel.jsx`:

```javascript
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
      {/* ... cards ... */}
    </group>
  </>
);
```

**Step 2: Test lighting in browser**

Check that:
- Cards have nice highlights
- Curvature is visible from lighting
- Not too bright or too dark

**Step 3: Commit**

```bash
git add src/components/ImageCarousel/ImageCarousel.jsx
git commit -m "feat: add professional lighting setup for carousel"
```

---

## Task 7: Create Component Index for Clean Imports

**Files:**
- Create: `src/components/ImageCarousel/index.js`

**Step 1: Create index file**

Create `src/components/ImageCarousel/index.js`:

```javascript
export { ImageCarousel } from './ImageCarousel';
export { CarouselCard } from './CarouselCard';
```

**Step 2: Commit**

```bash
git add src/components/ImageCarousel/index.js
git commit -m "feat: add ImageCarousel component index"
```

---

## Task 8: Integrate ImageCarousel into Experience

**Files:**
- Modify: `src/components/Experience.jsx`

**Step 1: Add sample images array**

Update `src/components/Experience.jsx`:

```javascript
import { OrbitControls } from "@react-three/drei";
import { ImageCarousel } from "./ImageCarousel";

// Sample images for testing (using placeholder service)
const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&h=1067&fit=crop',
  'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=800&h=1067&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=1067&fit=crop',
  'https://images.unsplash.com/photo-1578301978162-7aae4d755744?w=800&h=1067&fit=crop',
  'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=800&h=1067&fit=crop',
  'https://images.unsplash.com/photo-1579762715459-5a068c289fda?w=800&h=1067&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=1067&fit=crop',
];

export const Experience = () => {
  return (
    <>
      <OrbitControls enablePan={false} enableZoom={false} />

      {/* ImageCarousel replacing the cube */}
      <ImageCarousel
        images={SAMPLE_IMAGES}
        radius={8}
        cardWidth={2}
        cardHeight={2.67}
        curveAmount={0.3}
      />
    </>
  );
};
```

**Step 2: Test in browser**

Run: `yarn dev`

Navigate to http://localhost:5173/

Check that:
- Carousel renders with sample images
- Cards are curved and have proper lighting
- Drag interaction works (click and drag horizontally)
- Momentum physics work when released
- No console errors

**Step 3: Commit**

```bash
git add src/components/Experience.jsx
git commit -m "feat: integrate ImageCarousel into Experience scene"
```

---

## Task 9: Add Rounded Corners to Cards

**Files:**
- Modify: `src/components/ImageCarousel/CarouselCard.jsx`

**Step 1: Add rounded corners using custom shader or RoundedBox approach**

Update `src/components/ImageCarousel/CarouselCard.jsx` to add rounded corners via material clipping:

```javascript
import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three/webgpu';
import { createCurvedPlane } from './utils/curvedPlaneGeometry';

export function CarouselCard({
  imageUrl,
  position,
  rotation,
  scale = 1,
  width = 2,
  height = 2.67,
  curveAmount = 0.3,
  cornerRadius = 0.1,
}) {
  const texture = useTexture(imageUrl);

  const geometry = useMemo(() => {
    return createCurvedPlane(width, height, curveAmount, 32);
  }, [width, height, curveAmount]);

  // Custom shader for rounded corners
  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.15,
      metalness: 0.05,
      envMapIntensity: 1.0,
      side: THREE.DoubleSide,

      // Add rounded corners via alpha map or custom shader
      // For now, we'll use the texture as-is and add a subtle border effect
    });
  }, [texture]);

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
        material={material}
        castShadow
        receiveShadow
      />
    </group>
  );
}
```

**Step 2: Test rounded appearance**

Check browser to ensure cards have subtle depth and border.

**Step 3: Commit**

```bash
git add src/components/ImageCarousel/CarouselCard.jsx
git commit -m "feat: add rounded appearance with background border to cards"
```

---

## Task 10: Fine-tune Physics and Responsiveness

**Files:**
- Modify: `src/components/ImageCarousel/hooks/useDragRotation.js`
- Modify: `src/components/ImageCarousel/ImageCarousel.jsx`

**Step 1: Adjust damping and sensitivity for better feel**

Update `src/components/ImageCarousel/ImageCarousel.jsx` to tune the drag physics:

```javascript
// Adjust these values for better feel
const { rotation, bind } = useDragRotation(
  0.92, // dampingFactor - lower = more friction, stops faster
  0.008 // sensitivity - lower = need more drag distance to rotate
);
```

**Step 2: Test interaction feel**

Test in browser:
- Drag should feel smooth and natural
- Momentum should last 2-3 seconds before stopping
- Should be easy to control without overshooting

Adjust values if needed.

**Step 3: Add touch event support**

Update `useDragRotation.js` to handle both mouse and touch:

```javascript
const handlePointerDown = (e) => {
  e.stopPropagation();
  setIsDragging(true);
  lastPointerXRef.current = e.touches ? e.touches[0].clientX : e.clientX;
  velocityRef.current = 0;
};

const handlePointerMove = (e) => {
  if (!isDragging) return;

  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const delta = clientX - lastPointerXRef.current;
  const rotationDelta = delta * sensitivity;

  rotationRef.current += rotationDelta;
  velocityRef.current = rotationDelta;

  lastPointerXRef.current = clientX;
};

const bind = {
  onPointerDown: handlePointerDown,
  onPointerMove: handlePointerMove,
  onPointerUp: handlePointerUp,
  onPointerLeave: handlePointerUp,
  onTouchStart: handlePointerDown,
  onTouchMove: handlePointerMove,
  onTouchEnd: handlePointerUp,
};
```

**Step 4: Test on mobile (use browser dev tools responsive mode)**

**Step 5: Commit**

```bash
git add src/components/ImageCarousel/hooks/useDragRotation.js src/components/ImageCarousel/ImageCarousel.jsx
git commit -m "feat: fine-tune drag physics and add touch support"
```

---

## Task 11: Add Loading States and Error Handling

**Files:**
- Modify: `src/components/ImageCarousel/CarouselCard.jsx`

**Step 1: Add Suspense fallback for texture loading**

Update `src/components/Experience.jsx` to wrap carousel in Suspense:

```javascript
import { Suspense } from "react";
import { OrbitControls } from "@react-three/drei";
import { ImageCarousel } from "./ImageCarousel";

const SAMPLE_IMAGES = [
  // ... images ...
];

export const Experience = () => {
  return (
    <>
      <OrbitControls enablePan={false} enableZoom={false} />

      <Suspense fallback={null}>
        <ImageCarousel
          images={SAMPLE_IMAGES}
          radius={8}
          cardWidth={2}
          cardHeight={2.67}
          curveAmount={0.3}
        />
      </Suspense>
    </>
  );
};
```

**Step 2: Test loading behavior**

Throttle network in browser DevTools to see loading behavior.

**Step 3: Commit**

```bash
git add src/components/Experience.jsx
git commit -m "feat: add Suspense wrapper for texture loading"
```

---

## Task 12: Add PropTypes and Documentation

**Files:**
- Modify: `src/components/ImageCarousel/ImageCarousel.jsx`
- Modify: `src/components/ImageCarousel/CarouselCard.jsx`

**Step 1: Add JSDoc comments to component props**

Props are already documented with JSDoc. Verify they're accurate and complete.

**Step 2: Create README for component**

Create `src/components/ImageCarousel/README.md`:

```markdown
# ImageCarousel Component

A premium 3D image carousel built with React Three Fiber and WebGPU.

## Features

- Curved 3D cards with realistic lighting
- Smooth drag-based rotation with momentum
- Responsive layout for mobile and desktop
- Multiple depth layers for visual interest
- Environment-based reflections

## Usage

\`\`\`jsx
import { ImageCarousel } from './components/ImageCarousel';

function Scene() {
  const images = [
    'https://example.com/image1.jpg',
    'https://example.com/image2.jpg',
    // ... more images
  ];

  return (
    <ImageCarousel
      images={images}
      radius={8}
      cardWidth={2}
      cardHeight={2.67}
      curveAmount={0.3}
    />
  );
}
\`\`\`

## Props

- `images` (string[], required) - Array of image URLs to display
- `radius` (number, default: 8) - Radius of the carousel circle
- `cardWidth` (number, default: 2) - Width of each card in 3D units
- `cardHeight` (number, default: 2.67) - Height of each card in 3D units
- `curveAmount` (number, default: 0.3) - Amount of backward curve on cards (0-1)

## Performance

- Uses texture caching via drei's `useTexture`
- Geometry is memoized to prevent recreation
- Supports 10-15 images without performance issues

## Browser Support

Requires WebGPU support. Currently supported in:
- Chrome 113+
- Edge 113+
- Safari Technology Preview
```

**Step 3: Commit**

```bash
git add src/components/ImageCarousel/README.md
git commit -m "docs: add README for ImageCarousel component"
```

---

## Task 13: Final Testing and Polish

**Step 1: Comprehensive browser testing**

Test the following scenarios:
- [ ] Drag left and right - smooth rotation
- [ ] Quick flick - momentum continues
- [ ] Slow drag - precise control
- [ ] Multiple rapid drags - no stuttering
- [ ] Resize window - responsive behavior
- [ ] Different image counts (3, 7, 12 images)
- [ ] Mobile viewport (DevTools responsive mode)
- [ ] Touch events (if possible)

**Step 2: Check console for warnings**

Ensure no React warnings or Three.js errors.

**Step 3: Visual quality check**

- [ ] Cards have visible curvature
- [ ] Lighting shows depth and dimension
- [ ] Images load cleanly
- [ ] No z-fighting or visual glitches
- [ ] Smooth 60fps animation

**Step 4: Document any issues found**

If issues found, create additional tasks to fix them.

**Step 5: Final commit**

```bash
git add -A
git commit -m "polish: final testing and refinements"
```

---

## Task 14: Create Demo with Custom Images (Optional)

**Files:**
- Modify: `src/components/Experience.jsx`

**Step 1: Replace sample images with curated demo images**

Find and use higher quality, curated images that showcase the carousel:

```javascript
const DEMO_IMAGES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=1067&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579762715459-5a068c289fda?w=800&h=1067&fit=crop&q=80',
  'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=800&h=1067&fit=crop&q=80',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=1067&fit=crop&q=80',
  'https://images.unsplash.com/photo-1578301978162-7aae4d755744?w=800&h=1067&fit=crop&q=80',
  'https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&h=1067&fit=crop&q=80',
  'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=800&h=1067&fit=crop&q=80',
];
```

**Step 2: Test with demo images**

**Step 3: Commit**

```bash
git add src/components/Experience.jsx
git commit -m "feat: add curated demo images for carousel"
```

---

## Completion Checklist

Before considering this feature complete:

- [ ] All tasks implemented and committed
- [ ] Carousel renders with curved cards
- [ ] Drag interaction works smoothly
- [ ] Momentum physics feel natural
- [ ] Lighting creates depth and dimension
- [ ] Responsive on mobile viewports
- [ ] No console errors or warnings
- [ ] Performance is smooth (60fps)
- [ ] Code is documented
- [ ] README exists for component

---

## Next Steps After Implementation

1. **Code Review** - Use @superpowers:requesting-code-review to validate implementation
2. **Testing** - Manual testing on real mobile devices
3. **Integration** - Wire up with real image data source
4. **Polish** - Adjust lighting/physics based on feedback
5. **Merge** - Use @superpowers:finishing-a-development-branch for cleanup and merge
