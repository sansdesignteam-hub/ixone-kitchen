export type Product = { src: string; name: string; rot: number; scale: number; y: number };

// Hero carousel: the five transparent product cut-outs that exist in the Figma file.
export const heroProducts: Product[] = [
  { src: "/img/p-kettle-wood.webp", name: "Oak pour-over kettle", rot: -18.59, scale: 1, y: 0 },
  { src: "/img/p-cooker-green.webp", name: "Harbor multi cooker, forest", rot: -8, scale: 0.92, y: 40 },
  { src: "/img/p-kettle-black.webp", name: "Gooseneck kettle, black", rot: -12, scale: 0.95, y: 30 },
  { src: "/img/p-grinder.webp", name: "Burr coffee grinder", rot: 6, scale: 0.9, y: 10 },
  { src: "/img/p-cooker-wood.webp", name: "Harbor multi cooker, oak", rot: -8, scale: 0.92, y: 40 },
];

// Category chip previews: only categories that have a truly matching photo get one.
export const categoryPreview: Record<string, string> = {
  Cookware: "/img/r-pot.webp",
  "Coffee and Tea": "/img/p-kettle-black.webp",
  "Small Appliances": "/img/p-cooker-green.webp",
  Stove: "/img/g-1.webp",
  "Bundle Pan": "/img/g-4.webp",
};

export const heroTags = ["small batch", "timeless details", "design daily"];

export const navLinks = [
  { label: "Collections", href: "#collections", icon: "/icons/h-collections.svg", iconAfter: true },
  { label: "Our Philosophy", href: "#philosophy", icon: "/icons/h-philosophy.svg" },
  { label: "About Us", href: "#about", icon: "/icons/h-about.svg" },
];

export const categories = [
  ["Cookware", "Coffee and Tea", "Small Appliances", "Kitchen Storage", "Bakeware", "Utensils"],
  ["Beginner Kit", "Bundle Pan", "Knife", "Stove", "Napkins"],
];

// Gallery wheel. The Figma arc repeats g-2 three times and leaves two grey #D9D9D9
// placeholder fills behind it; here every visible slot gets a distinct photo.
export const gallery = [
  { src: "/img/g-1.webp", alt: "Ceramic pot simmering on an induction hob" },
  { src: "/img/g-2.webp", alt: "Oak-finish air fryer on a dark table" },
  { src: "/img/g-3.webp", alt: "Skewers on a grill pan over an induction plate" },
  { src: "/img/g-4.webp", alt: "Stir fry in a cream wok on an oak counter" },
  { src: "/img/f-airfryer-open.webp", alt: "Air fryer with the basket pulled out" },
  { src: "/img/r-woman.webp", alt: "Brewing pour-over coffee at the counter" },
  { src: "/img/g-5.webp", alt: "Vegetable stir fry with a glass lid" },
  { src: "/img/g-6.webp", alt: "Cooking stir fry seen from above" },
  { src: "/img/g-7.webp", alt: "Woman in an oak and green kitchen" },
];

export const collections = [
  { name: "Cookware", items: ["Fry Pan", "Dutch Oven"], price: 99, preview: ["/img/r-pot.webp", "/img/p-cooker-green.webp"] },
  { name: "Coffee & Tea", items: ["Kettle", "Grinder", "Pour Over"], price: 79, preview: ["/img/p-kettle-black.webp", "/img/p-grinder.webp"] },
  { name: "Bakeware", items: ["Loaf Pan", "Baking Dish", "Sheet Pan"], price: 39, preview: [] as string[] },
  { name: "Kitchen Essentials", items: ["Knife Set", "Boards", "Utensils"], price: 29, preview: ["/img/p-cooker-wood.webp", "/img/r-cooker.webp"] },
];

export const reviewProducts = [
  { src: "/img/r-pot.webp", name: "Ixone Multipurpose Pot", sub: "Stainless steel" },
  { src: "/img/r-cooker.webp", name: "Ixone Harbor Multi Cooker", sub: "Food grade stainless" },
  { src: "/img/c-kettle-card.webp", name: "Ixone Oak Pour-Over Kettle", sub: "Natural materials" },
];

export const socials = [
  { label: "Instagram", href: "https://instagram.com", icon: "insta" },
  { label: "X", href: "https://x.com", icon: "x" },
  { label: "TikTok", href: "https://tiktok.com", icon: "tiktok" },
];
