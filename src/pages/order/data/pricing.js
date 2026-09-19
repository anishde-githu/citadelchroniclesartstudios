// The single source of truth for pricing. The AI assistant explains these
// numbers to the customer but never invents or overrides them.

export const BASE_PRICE = {
  "Custom Painting": 15000,
  Portrait: 12000,
  "Digital Artwork": 6000,
  Photography: 8000,
  Illustration: 5000,
  "Wall Art": 9000,
  "Art Print": 3000,
  "Commercial Artwork": 20000,
  Other: 10000
};

export const SIZE_FEE_PHYSICAL = {
  "Small (up to 12x16 in)": 0,
  "Medium (16x20 in)": 1500,
  "Large (24x30 in)": 2500,
  "Extra Large (30x40 in)": 4000,
  "Custom Dimensions": 3000
};

export const QUALITY_FEE_DIGITAL = {
  "Web / Social Media": 0,
  "High Resolution": 800,
  "Print Ready": 1500,
  Custom: 1000
};

export const MATERIAL_FEE = { Canvas: 1500, Paper: 500, Board: 1000, Other: 800 };

export const FRAME_FEE = { None: 0, Standard: 1200, Premium: 3000, Custom: 2500 };

export const DELIVERY_FEE_PHYSICAL = {
  "Home Delivery": 500,
  "Studio Pickup": 0,
  "Exhibition/Event Delivery": 800,
  Other: 500
};

export function computePricing(s) {
  const base = BASE_PRICE[s.order.type] || BASE_PRICE.Other;
  const subjectFee = Math.max(0, (s.aiExtracted.subjects || 1) - 1) * 2000;
  let sizeFee = 0,
    materialFee = 0,
    frameFee = 0,
    deliveryFee = 0,
    complexityFee = 0;

  if (s.order.format === "physical") {
    sizeFee = SIZE_FEE_PHYSICAL[s.production.size] || 0;
    materialFee = MATERIAL_FEE[s.production.medium] || 0;
    frameFee = FRAME_FEE[s.production.frame] || 0;
    deliveryFee = DELIVERY_FEE_PHYSICAL[s.delivery.method] || 0;
  } else if (s.order.format === "digital") {
    sizeFee = QUALITY_FEE_DIGITAL[s.production.quality] || 0;
    const extra = (s.production.extraFormats || []).length;
    if (extra > 1) complexityFee += (extra - 1) * 300;
    deliveryFee = 0;
  }

  if ((s.references || []).length > 3) complexityFee += 500;

  let subtotal = base + subjectFee + sizeFee + materialFee + frameFee + deliveryFee + complexityFee;

  let rush = false,
    rushFee = 0;
  if (s.deadline.date) {
    const days = Math.ceil((new Date(s.deadline.date) - new Date()) / 86400000);
    if (days >= 0 && days < 14) {
      rush = true;
      rushFee = Math.round(subtotal * 0.2);
    }
  }
  subtotal += rushFee;

  const discount = 0;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + tax;

  return {
    base,
    subjectFee,
    sizeFee,
    materialFee,
    frameFee,
    deliveryFee,
    complexityFee,
    rush,
    rushFee,
    discount,
    tax,
    total
  };
}

export function inr(n) {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
