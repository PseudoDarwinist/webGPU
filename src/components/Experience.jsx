import { Suspense } from "react";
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
