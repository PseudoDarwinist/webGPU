# ImageCarousel Component Design

**Date:** 2025-11-07
**Component:** ImageCarousel
**Status:** Approved for Implementation

## Overview

A premium 3D image carousel component that displays images in a circular arrangement with curved cards, professional lighting, and smooth drag interactions. Designed to match the reference aesthetic with high-quality materials and proper depth layering.

## Requirements

### Visual Requirements
- Curved/bent cards with 3D concave geometry (not flat planes)
- Rounded corners with smooth edges
- High-quality reflective materials with proper lighting
- Multiple depth layers with scaled cards in background
- Professional environment-based lighting
- Perspective scaling based on distance from viewer

### Interaction Requirements
- Click/drag to rotate the carousel horizontally
- Smooth momentum/inertia when drag is released
- No auto-rotation (user-controlled only)
- Cards are display-only (no click handlers on individual cards)
- Responsive to viewport size

## Component API

```jsx
<ImageCarousel
  images={string[]}          // Array of image URLs (required)
  radius={number}            // Radius of carousel circle (default: 8)
  cardAspect={number}        // Card aspect ratio width/height (default: 3/4)
  curveAmount={number}       // Amount of backward curve on cards (default: 0.3)
/>
```

## Architecture

### Card Geometry
- **Base:** PlaneGeometry with custom vertex displacement
- **Curvature:** Apply vertex shader or manual vertex manipulation to bend edges backward
- **Corners:** Use RoundedBox from drei or custom shader for rounded corners
- **UV Mapping:** Preserve proper UV coordinates for texture display
- **Segments:** Higher segment count (32x32) for smooth curvature

### Material Configuration
```javascript
{
  type: 'MeshStandardMaterial',
  map: textureFromImage,
  roughness: 0.1-0.2,        // Subtle shine
  metalness: 0.05,            // Slight reflectivity
  envMapIntensity: 1.0,       // Environment reflections
  side: THREE.DoubleSide      // Visible from both sides
}
```

### Circular Layout
- **Primary Layer:** 5-7 cards at main radius
- **Secondary Layer:** Smaller cards at larger radius for depth
- **Tertiary Layer:** Even smaller cards further back
- **Positioning:** Use `Math.sin(angle)` and `Math.cos(angle)` for circular placement
- **Rotation:** Cards face toward center of circle
- **Scaling:** Apply scale multiplier based on distance from camera
  - Front cards: scale 1.0
  - Mid cards: scale 0.7-0.8
  - Back cards: scale 0.5-0.6

### Drag Interaction System
```javascript
// State tracking
- rotationAngle (current rotation in radians)
- isDragging (boolean)
- lastPointerX (last pointer X position)
- velocity (rotation velocity for momentum)

// Event handlers
- onPointerDown: Start drag, capture initial X
- onPointerMove: Calculate delta, update rotation angle
- onPointerUp: Release drag, apply velocity
- useFrame: Smooth rotation with lerp, apply damping to velocity
```

### Lighting Setup
- **Ambient Light:** Low intensity (0.4) for base illumination
- **Directional Light:** From front-top (position: [5, 5, 5]) for highlights
- **Spot Light:** Focused on center card for emphasis
- **Environment:** Use drei's `<Environment preset="city" />` for realistic reflections

### Responsive Behavior
```javascript
// Viewport-based adjustments
const { width } = useThree((state) => state.viewport)

- radius: width < 5 ? 4 : 8
- visibleCards: width < 5 ? 5 : 7
- cardScale: width < 5 ? 0.8 : 1.0
```

## File Structure

```
src/
  components/
    ImageCarousel/
      ImageCarousel.jsx       // Main component
      CarouselCard.jsx        // Individual card component
      useDragRotation.js      // Custom hook for drag logic
      curvedPlaneGeometry.js  // Custom geometry helper
```

## Implementation Details

### CarouselCard Component
Responsible for:
- Creating curved plane geometry
- Loading and applying image texture
- Applying material with proper settings
- Handling rounded corners
- Positioning and rotation in circle

### useDragRotation Hook
Manages:
- Pointer event listeners
- Rotation state
- Velocity calculation
- Momentum/inertia physics
- Smooth lerping in useFrame

### curvedPlaneGeometry Helper
Creates:
- PlaneGeometry with sufficient segments
- Applies vertex displacement for backward curve
- Maintains UV mapping
- Returns BufferGeometry ready for use

## Technical Considerations

### Performance
- Use `useMemo` for geometry creation
- Use `useTexture` from drei for efficient texture loading
- Consider instancing if many cards are needed
- Apply frustum culling for off-screen cards

### WebGPU Compatibility
- Ensure custom shaders (if used) are WebGPU-compatible
- Test with existing WebGPU renderer setup in App.jsx
- Verify drei components work with WebGPU backend

### Image Loading
- Handle loading states gracefully
- Use drei's `<Image>` component or custom texture loading
- Add fallback for failed image loads
- Consider lazy loading for large image arrays

## Success Criteria

- Cards have visible curvature matching reference image
- Smooth drag interaction with natural momentum
- Professional appearance with proper lighting and materials
- Responsive behavior across viewport sizes
- No performance issues with 10-15 images
- Clean, reusable component API
