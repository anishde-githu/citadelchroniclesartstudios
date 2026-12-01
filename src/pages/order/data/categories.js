import img1 from "../../../assets/rain/1.png";
import img2 from "../../../assets/rain/2.png";
import img3 from "../../../assets/rain/3.png";
import img4 from "../../../assets/rain/4.png";
import img5 from "../../../assets/rain/5.png";
import img6 from "../../../assets/rain/6.png";
import img7 from "../../../assets/rain/7.png";
import img8 from "../../../assets/rain/8.png";
import img9 from "../../../assets/rain/9.png";
import img10 from "../../../assets/rain/10.png";
import img11 from "../../../assets/rain/11.png";
import img12 from "../../../assets/rain/12.png";
import img13 from "../../../assets/rain/13.png";
import img14 from "../../../assets/rain/14.png";
import img24 from "../../../assets/rain/24.png";
import img25 from "../../../assets/rain/25.png";
import img26 from "../../../assets/rain/26.png";
import img27 from "../../../assets/rain/27.png";
import img28 from "../../../assets/rain/28.png";
import img29 from "../../../assets/rain/29.png";
import img30 from "../../../assets/rain/30.png";
import img31 from "../../../assets/rain/31.png";
import heroImg from "../../../assets/hero.png";

export const CATEGORY_GROUPS = [
  {
    id: "all",
    label: "All Disciplines",
    subtitle: "Every creative craft offered by Citadel Chronicles",
  },
  {
    id: "traditional",
    label: "Traditional Art & Painting",
    eyebrow: "Atelier · Handcrafted Works",
    subtitle: "Bespoke paintings, drawings, and fine art crafted by hand.",
  },
  {
    id: "photography",
    label: "Photography & Visual Production",
    eyebrow: "Lens & Light · Visual Stories",
    subtitle: "Editorial sessions, portraits, events, and fine retouching.",
  },
  {
    id: "digital",
    label: "Digital Design & Creative Technology",
    eyebrow: "Studio Digital · Systems & Interfaces",
    subtitle: "Websites, interfaces, brand identities, and visual systems.",
  },
  {
    id: "other",
    label: "Other & Bespoke Concepts",
    eyebrow: "Experimental · Cross-Disciplinary",
    subtitle: "Multidisciplinary or unconventional creative visions.",
  },
];

// deliveryMode:
// - "physical": requires physical delivery / studio pickup address
// - "digital": delivered digitally
// - "conditional": depends on answers (e.g. physical vs digital output)
export const SERVICE_CATEGORIES = [
  // A. Traditional Art & Painting
  {
    id: "custom-painting",
    group: "traditional",
    name: "Custom Painting",
    shortDesc: "An original painting built around your story, space, and vision.",
    tag: "Atelier Signature",
    image: img1,
    motif: "palette",
    deliveryMode: "physical",
  },
  {
    id: "portrait-painting",
    group: "traditional",
    name: "Portrait Painting",
    shortDesc: "Intimate hand-painted portraits of individuals, couples, or families.",
    tag: "Heirloom",
    image: img2,
    motif: "portrait",
    deliveryMode: "physical",
  },
  {
    id: "landscape-painting",
    group: "traditional",
    name: "Landscape Painting",
    shortDesc: "Atmospheric horizons, architecture, and places rich with memory.",
    tag: "Scenography",
    image: img3,
    motif: "horizon",
    deliveryMode: "physical",
  },
  {
    id: "abstract-art",
    group: "traditional",
    name: "Abstract Art",
    shortDesc: "Expressive form, texture, and colour shaped by emotion and space.",
    tag: "Contemporary",
    image: img4,
    motif: "abstract",
    deliveryMode: "physical",
  },
  {
    id: "canvas-painting",
    group: "traditional",
    name: "Canvas Painting",
    shortDesc: "Gallery-wrapped or framed stretched canvas statements built to endure.",
    tag: "Gallery Canvas",
    image: img5,
    motif: "frame",
    deliveryMode: "physical",
  },
  {
    id: "watercolour-artwork",
    group: "traditional",
    name: "Watercolour Artwork",
    shortDesc: "Luminous washes, delicate granulation, and poetic transparency.",
    tag: "Fine Paper",
    image: img6,
    motif: "wash",
    deliveryMode: "physical",
  },
  {
    id: "acrylic-painting",
    group: "traditional",
    name: "Acrylic Painting",
    shortDesc: "Vibrant layered pigments with crisp edges or rich impasto texture.",
    tag: "Bold Pigment",
    image: img7,
    motif: "layers",
    deliveryMode: "physical",
  },
  {
    id: "oil-painting",
    group: "traditional",
    name: "Oil Painting",
    shortDesc: "Classical depth, luminous glazes, and archival museum longevity.",
    tag: "Fine Oil",
    image: img8,
    motif: "glaze",
    deliveryMode: "physical",
  },
  {
    id: "sketching-pencil-art",
    group: "traditional",
    name: "Sketching and Pencil Art",
    shortDesc: "Graphite, charcoal, and pen studies focused on line and expression.",
    tag: "Monochrome",
    image: img9,
    motif: "pencil",
    deliveryMode: "physical",
  },
  {
    id: "custom-illustration",
    group: "traditional",
    name: "Custom Illustration",
    shortDesc: "Narrative illustrations for books, campaigns, gifts, or editorial print.",
    tag: "Storytelling",
    image: img10,
    motif: "ink",
    deliveryMode: "conditional",
  },

  // B. Photography & Visual Production
  {
    id: "professional-photography",
    group: "photography",
    name: "Professional Photography Session",
    shortDesc: "Directed studio or on-location shoots crafted with cinematic light.",
    tag: "Production",
    image: img11,
    motif: "lens",
    deliveryMode: "digital",
  },
  {
    id: "portrait-photography",
    group: "photography",
    name: "Portrait Photography",
    shortDesc: "Editorial, personal, couple, or creative portraiture with soul.",
    tag: "Character",
    image: img12,
    motif: "aperture",
    deliveryMode: "digital",
  },
  {
    id: "event-photography",
    group: "photography",
    name: "Event Photography",
    shortDesc: "Documentary and atmospheric coverage for milestones and gatherings.",
    tag: "Coverage",
    image: img13,
    motif: "shutter",
    deliveryMode: "digital",
  },
  {
    id: "product-photography",
    group: "photography",
    name: "Product Photography",
    shortDesc: "Styled still-life and commercial imagery tailored for refined brands.",
    tag: "Commercial",
    image: img14,
    motif: "studioLight",
    deliveryMode: "digital",
  },
  {
    id: "photo-editing-retouching",
    group: "photography",
    name: "Photo Editing and Retouching",
    shortDesc: "Colour grading, restoration, skin retouching, and tonal finishing.",
    tag: "Post-Production",
    image: img24,
    motif: "tone",
    deliveryMode: "digital",
  },
  {
    id: "creative-photo-manipulation",
    group: "photography",
    name: "Creative Photo Manipulation",
    shortDesc: "Surreal composites, atmospheric scenes, and cinematic visual alchemy.",
    tag: "Compositing",
    image: img25,
    motif: "prism",
    deliveryMode: "digital",
  },

  // C. Digital Design & Creative Technology
  {
    id: "website-design-dev",
    group: "digital",
    name: "Website Design and Development",
    shortDesc: "Bespoke, expressive websites and web applications built end-to-end.",
    tag: "Web Studio",
    image: img26,
    motif: "browser",
    deliveryMode: "digital",
  },
  {
    id: "ui-ux-design",
    group: "digital",
    name: "UI/UX Design",
    shortDesc: "Thoughtful user journeys, wireframes, design systems, and prototypes.",
    tag: "Product Craft",
    image: img27,
    motif: "grid",
    deliveryMode: "digital",
  },
  {
    id: "mobile-app-design",
    group: "digital",
    name: "Mobile Application Design",
    shortDesc: "iOS and Android product interfaces built for clarity and delight.",
    tag: "Mobile",
    image: img28,
    motif: "mobile",
    deliveryMode: "digital",
  },
  {
    id: "digital-mockups",
    group: "digital",
    name: "Digital Mockups",
    shortDesc: "Photorealistic packaging, device, apparel, and gallery staging mockups.",
    tag: "Presentation",
    image: img29,
    motif: "cube",
    deliveryMode: "digital",
  },
  {
    id: "logo-brand-identity",
    group: "digital",
    name: "Logo and Brand Identity Design",
    shortDesc: "Distinctive marks, typography systems, palettes, and brand guidelines.",
    tag: "Identity",
    image: img30,
    motif: "crest",
    deliveryMode: "digital",
  },
  {
    id: "poster-graphic-design",
    group: "digital",
    name: "Poster and Graphic Design",
    shortDesc: "Key art, exhibition posters, print collateral, and visual campaigns.",
    tag: "Key Art",
    image: img31,
    motif: "poster",
    deliveryMode: "conditional",
  },
  {
    id: "social-media-design",
    group: "digital",
    name: "Social Media Creative Design",
    shortDesc: "Cohesive campaign grids, carousels, motion-ready stills, and templates.",
    tag: "Campaigns",
    image: heroImg,
    motif: "spark",
    deliveryMode: "digital",
  },
  {
    id: "presentation-editorial",
    group: "digital",
    name: "Presentation and Editorial Design",
    shortDesc: "Pitch decks, lookbooks, catalogues, and publication layouts.",
    tag: "Editorial",
    image: img10,
    motif: "book",
    deliveryMode: "conditional",
  },
  {
    id: "custom-digital-creative",
    group: "digital",
    name: "Custom Digital Creative Projects",
    shortDesc: "Interactive visuals, generative experiences, and bespoke digital art.",
    tag: "Interactive",
    image: img25,
    motif: "orbit",
    deliveryMode: "digital",
  },

  // D. Other
  {
    id: "custom-request",
    group: "other",
    name: "Something Else / Custom Request",
    shortDesc: "Have an unconventional or cross-disciplinary vision? Tell us everything.",
    tag: "Bespoke",
    image: img1,
    motif: "compass",
    deliveryMode: "conditional",
  },
];

export function getCategoryById(id) {
  return SERVICE_CATEGORIES.find((cat) => cat.id === id) || null;
}

export function getGroupById(id) {
  return CATEGORY_GROUPS.find((g) => g.id === id) || null;
}
