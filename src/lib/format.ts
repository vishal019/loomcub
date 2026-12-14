export const FREE_SHIPPING_THRESHOLD = 1999;
export const STANDARD_SHIPPING_FEE = 149;

export const AGE_GROUPS = [
  "0-2 Years",
  "2-4 Years",
  "4-6 Years",
  "6-8 Years",
  "8-10 Years",
  "10-12 Years",
] as const;

export const SIZES = [
  "6-12M",
  "1-2Y",
  "2-3Y",
  "3-4Y",
  "4-5Y",
  "5-6Y",
  "6-8Y",
  "8-10Y",
  "10-12Y",
] as const;

export const SIZE_GUIDE_ROWS = [
  { size: "6-12M", age: "0–1 Year", height: "68–76 cm", chest: "47 cm", waist: "46 cm" },
  { size: "1-2Y", age: "1–2 Years", height: "80–92 cm", chest: "51 cm", waist: "49 cm" },
  { size: "2-3Y", age: "2–3 Years", height: "92–98 cm", chest: "53 cm", waist: "51 cm" },
  { size: "3-4Y", age: "3–4 Years", height: "98–104 cm", chest: "55 cm", waist: "52 cm" },
  { size: "4-5Y", age: "4–5 Years", height: "104–110 cm", chest: "57 cm", waist: "54 cm" },
  { size: "5-6Y", age: "5–6 Years", height: "110–116 cm", chest: "59 cm", waist: "55 cm" },
  { size: "6-8Y", age: "6–8 Years", height: "116–128 cm", chest: "63 cm", waist: "57 cm" },
  { size: "8-10Y", age: "8–10 Years", height: "128–140 cm", chest: "68 cm", waist: "60 cm" },
  { size: "10-12Y", age: "10–12 Years", height: "140–152 cm", chest: "74 cm", waist: "63 cm" },
];

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(price: number, compareAtPrice?: number | null): number {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function parseAgeGroups(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}
