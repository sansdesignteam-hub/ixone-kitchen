export type Product = { src: string; name: string; rot: number; scale: number; y: number; w: number; h: number; widths: number[] };

/** Smaller render of a product cut-out (preloader, thumbnail, previews). */
export const thumb = (src: string) => src.replace(".webp", "-480.webp");
export const srcSet = (p: Product) => [...p.widths.map((w) => `${p.src.replace(".webp", `-${w}.webp`)} ${w}w`), `${p.src} ${p.w}w`].join(", ");
// must match the .hero__stage widths in globals.css; the preloader uses the same value so the file is fetched once
export const HERO_SIZES = "(max-width: 900px) min(calc(100vw - 56px), 520px), (max-width: 1180px) 560px, 774px";

// Hero carousel: the five transparent product cut-outs that exist in the Figma file.
export const heroProducts: Product[] = [
  { src: "/img/p-kettle-wood.webp", name: "Oak pour-over kettle", rot: -18.59, scale: 1, y: 0, w: 1254, h: 1254, widths: [640, 960] },
  { src: "/img/p-cooker-green.webp", name: "Harbor multi cooker, forest", rot: -8, scale: 0.92, y: 40, w: 1200, h: 960, widths: [480, 800] },
  { src: "/img/p-kettle-black.webp", name: "Gooseneck kettle, black", rot: -12, scale: 0.95, y: 30, w: 1200, h: 960, widths: [480, 800] },
  { src: "/img/p-grinder.webp", name: "Burr coffee grinder", rot: 6, scale: 0.9, y: 10, w: 1200, h: 960, widths: [480, 800] },
  { src: "/img/p-cooker-wood.webp", name: "Harbor multi cooker, oak", rot: -8, scale: 0.92, y: 40, w: 1200, h: 960, widths: [480, 800] },
];

// Category chip previews: only categories that have a truly matching photo get one.
export const categoryPreview: Record<string, string> = {
  Cookware: "/img/r-pot.webp",
  "Coffee and Tea": "/img/p-kettle-black-480.webp",
  "Small Appliances": "/img/p-cooker-green-480.webp",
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
  { src: "/img/g-2-640.webp", alt: "Oak-finish air fryer on a dark table" },
  { src: "/img/g-3.webp", alt: "Skewers on a grill pan over an induction plate" },
  { src: "/img/g-4.webp", alt: "Stir fry in a cream wok on an oak counter" },
  { src: "/img/f-airfryer-open.webp", alt: "Air fryer with the basket pulled out" },
  { src: "/img/r-woman.webp", alt: "Brewing pour-over coffee at the counter" },
  { src: "/img/g-5.webp", alt: "Vegetable stir fry with a glass lid" },
  { src: "/img/g-6.webp", alt: "Cooking stir fry seen from above" },
  { src: "/img/g-7.webp", alt: "Woman in an oak and green kitchen" },
];

export const collections = [
  { name: "Cookware", items: ["Fry Pan", "Dutch Oven"], price: 99, preview: ["/img/r-pot.webp", "/img/p-cooker-green-480.webp"] },
  { name: "Coffee & Tea", items: ["Kettle", "Grinder", "Pour Over"], price: 79, preview: ["/img/p-kettle-black-480.webp", "/img/p-grinder-480.webp"] },
  { name: "Bakeware", items: ["Loaf Pan", "Baking Dish", "Sheet Pan"], price: 39, preview: [] as string[] },
  { name: "Kitchen Essentials", items: ["Knife Set", "Boards", "Utensils"], price: 29, preview: ["/img/p-cooker-wood-480.webp", "/img/r-cooker.webp"] },
];

export const reviewProducts = [
  { src: "/img/r-pot.webp", name: "Ixone Multipurpose Pot", sub: "Stainless steel" },
  { src: "/img/r-cooker.webp", name: "Ixone Harbor Multi Cooker", sub: "Food grade stainless" },
  { src: "/img/c-kettle-card.webp", name: "Ixone Oak Pour-Over Kettle", sub: "Natural materials" },
];

// Reviews: the first is the review from the design. The other two are SAMPLE copy for this concept
// build (not real customers) and must be replaced with real reviews before any commercial use.
// `cards` are indexes into reviewProducts shown left/right with each review.
export const reviews = [
  {
    quote: "I love the coffee and tea kitchenware from this brand! The designs are beautiful and functional. Every morning feels special brewing coffee in their stylish mugs and elegant teapots.",
    name: "Tsana", role: "Writer",
    img: "/img/r-woman.webp", pos: "50% 50%", avatar: "/img/r-avatar.webp",
    alt: "Customer brewing pour-over coffee in her kitchen",
    cards: [0, 1], video: "/assets/animations/lifestyle/kitchen-lifestyle",
  },
  {
    quote: "Cooking together is our favourite part of the weekend. The pans heat evenly, clean up in minutes and still look new after a year of daily use. They make the whole kitchen feel calmer.",
    name: "Raka & Dinda", role: "Home cooks",
    img: "/img/g-6.webp", pos: "50% 60%", avatar: "/img/g-6.webp",
    alt: "Two people cooking vegetables in a pan on a black cooktop",
    cards: [1, 0], video: null,
  },
  {
    quote: "The oak pour-over kettle is the piece guests always ask about. It pours slow and steady, feels great in the hand, and the warm wood finish fits perfectly with the rest of my kitchen.",
    name: "Maya", role: "Café owner",
    img: "/img/g-7.webp", pos: "35% 50%", avatar: "/img/g-7.webp",
    alt: "Woman pouring water from a kettle in a warm wooden kitchen",
    cards: [2, 0], video: null,
  },
];

// Sans Brothers channels: exact URLs and order from the SB website standard (credit block).
export const SB_SITE = "https://www.sansbrothers.com/";
export const SB_EMAIL = "hello@sansbrothers.com";
export const sbSocials = [
  { label: "Dribbble", href: "https://dribbble.com/sansbrothers" },
  { label: "Behance", href: "https://www.behance.net/sansbrothers" },
  { label: "Instagram", href: "https://www.instagram.com/hellosansbrothers/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/hello-sans-brothers/" },
  { label: "Contra", href: "https://contra.com/sansbrothers/work" },
];

/** Concept site: CTAs open an email whose subject names the project and the button that was pressed. */
export const mailto = (button: string) => `mailto:${SB_EMAIL}?subject=${encodeURIComponent(`IXONE concept — ${button}`)}`;
