export type ProductImage = {
  src: string;
  alt: string;
  feature?: boolean;
};

const unsplash = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const gallery: ProductImage[] = [
  {
    src: unsplash("photo-1567538096630-e0c55bd6374c", 1400),
    alt: "Lounge chair in a sunlit room",
    feature: true,
  },
  {
    src: unsplash("photo-1519947486511-46149fa0a254"),
    alt: "Mid-century chair detail",
  },
  {
    src: unsplash("photo-1506439773649-6e0eb8cfb237"),
    alt: "Designer chair against a plain wall",
  },
  {
    src: unsplash("photo-1592078615290-033ee584e267"),
    alt: "Velvet armchair in studio light",
  },
  {
    src: unsplash("photo-1555041469-a586c61ea9bc"),
    alt: "Living room composition with lounge chair",
  },
];

export const product = {
  eyebrow: "Limited drop · 142 of 500",
  name: "Aalto Lounge Chair",
  tagline: "Captured in 3D Gaussian Splatting — see every grain, in real time.",
  price: 1_490,
  compareAt: 1_790,
  description:
    "Solid white-oak frame, hand-stitched bouclé upholstery, and the kind of silhouette that survives three decades of trends. Rotate the model below to inspect every joint — what you see in WebGL is what ships in the crate.",
  specs: [
    ["Frame", "FSC white oak"],
    ["Upholstery", "Bouclé · ivory"],
    ["Dimensions", "82 × 78 × 74 cm"],
    ["Weight", "11.4 kg"],
    ["Capture", "SPZ · 320k splats"],
    ["Ships in", "5–7 days"],
  ] as const,
};
