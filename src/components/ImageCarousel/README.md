# ImageCarousel Component

A premium 3D image carousel built with React Three Fiber and WebGPU.

## Features

- Curved 3D cards with realistic lighting
- Smooth drag-based rotation with momentum
- Responsive layout for mobile and desktop
- Multiple depth layers for visual interest
- Environment-based reflections

## Usage

```jsx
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
```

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
