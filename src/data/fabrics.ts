import type { FabricSpec } from "@/types/apparel";

export const FABRICS: FabricSpec[] = [
  {
    id: "combed-organic-jersey",
    slug: "combed-organic-jersey",
    name: "Combed Organic Single Jersey",
    composition: "100% GOTS-Certified Organic Cotton",
    weaveType: "20s / 24s Compact Ring-Spun Knit",
    gsm: "240–280 GSM",
    shrinkageRate: "< 3% (Bio-washed)",
    swatchImagePath: "/images/fabrics/organic-jersey.png",
    bestFor: ["Boxy Tees", "Longsleeves", "Core Basics"],
    certifications: ["GOTS", "OEKO-TEX Standard 100"],
    description:
      "Dense, dry-hand knit engineered to hold boxy structure without twisting after repeat wash cycles.",
  },
  {
    id: "french-terry-loopback",
    slug: "french-terry-loopback",
    name: "Heavy Loopback French Terry",
    composition: "100% Combed Cotton (or 85/15 Cotton-Recycled Poly)",
    weaveType: "3-End Fleece / Unbrushed Loopback",
    gsm: "380–450 GSM",
    shrinkageRate: "< 2.5% (Pre-shrunk)",
    swatchImagePath: "/images/fabrics/french-terry.png",
    bestFor: ["Hoodies", "Crewnecks", "Heavyweight Sweatpants"],
    certifications: ["OEKO-TEX Standard 100", "BCI Cotton"],
    description:
      "Crisp outer face ideal for sharp embroidery and high-density prints, paired with breathable interior loops.",
  },
  {
    id: "european-flax-linen",
    slug: "european-flax-linen",
    name: "Washed Flax Linen & Linen-Cotton",
    composition: "100% Linen or 55% Linen / 45% Cotton",
    weaveType: "Plain Slub Woven",
    gsm: "155–185 GSM",
    shrinkageRate: "< 2% (Enzyme stone-washed)",
    swatchImagePath: "/images/fabrics/flax-linen.png",
    bestFor: ["Resort Shirts", "Summer Trousers", "Co-ord Sets"],
    certifications: ["OEKO-TEX Standard 100", "European Flax Mill Partner"],
    description:
      "Airy summer drape pre-washed on the bolt to eliminate post-purchase shrinkage for UK, Canadian, and South African retail.",
  },
  {
    id: "organic-cotton-twill",
    slug: "organic-cotton-twill",
    name: "Brushed Cavalry Cotton Twill",
    composition: "98% Cotton / 2% Elastane or 100% Cotton",
    weaveType: "3x1 Diagonal Twill",
    gsm: "260–310 GSM",
    shrinkageRate: "< 2.5% (Sanforized)",
    swatchImagePath: "/images/fabrics/cotton-twill.png",
    bestFor: ["Pleated Trousers", "Workwear Jackets", "Overshirts"],
    certifications: ["OEKO-TEX Standard 100", "GOTS Option"],
    description:
      "High-abrasion diagonal weave with subtle peach-finish softness, tailored for structured bottoms and outerwear.",
  },
];

export function getFabricBySlug(slug: string): FabricSpec | undefined {
  return FABRICS.find((f) => f.slug === slug || f.id === slug);
}
