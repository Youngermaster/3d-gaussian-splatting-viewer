export type ProductImage = {
  src: string;
  alt: string;
};

const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const heroImage: ProductImage = {
  src: unsplash("photo-1567538096630-e0c55bd6374c", 2000),
  alt: "Aalto Lounge Chair in a sunlit room",
};

export const lifestyle: ProductImage[] = [
  { src: unsplash("photo-1519947486511-46149fa0a254", 1000), alt: "Detail shot" },
  { src: unsplash("photo-1506439773649-6e0eb8cfb237", 1000), alt: "In a studio" },
  { src: unsplash("photo-1555041469-a586c61ea9bc", 1000), alt: "In a living room" },
];

export const product = {
  name: "Aalto Lounge Chair",
  tagline: "Real geometry. Captured in light.",
  price: 1_490,
  description:
    "Solid white-oak frame, hand-stitched bouclé upholstery, and a silhouette that survives three decades of trends.",
  specs: [
    ["Frame", "FSC white oak"],
    ["Upholstery", "Bouclé · ivory"],
    ["Dimensions", "82 × 78 × 74 cm"],
    ["Weight", "11.4 kg"],
    ["Capture", "SPZ · 320k splats"],
    ["Ships in", "5–7 days"],
  ] as const,
};
