import type { BaseGarment } from "@/types/apparel";

export const BASE_GARMENTS: BaseGarment[] = [
  {
    id: "boxy-heavy-tee",
    slug: "boxy-heavy-tee",
    name: "Boxy Heavyweight Tee",
    category: "tops",
    silhouetteType: "Drop-Shoulder Crewneck",
    gsmRange: "240–280 GSM",
    defaultFabricId: "combed-organic-jersey",
    moqUnits: 50,
    sampleLeadDays: "7–10 days",
    bulkLeadDays: "21–28 days",
    samplePriceUsd: 45,
    imagePath: "/images/base-silhouettes/boxy-heavy-tee.png",
    fitNotes:
      "Wide rib collar (2.5 cm), relaxed boxy chest, twin-needle hem stitching.",
    customizableOptions: [
      "Custom Pantone garment dye",
      "Woven neck & care labels",
      "Screen print / puff / high-density embroidery",
      "Custom sleeve & body grading",
    ],
  },
  {
    id: "loopback-zip-hoodie",
    slug: "loopback-zip-hoodie",
    name: "Loopback Cropped Hoodie",
    category: "tops",
    silhouetteType: "Structured Raglan / Drop-Shoulder",
    gsmRange: "380–450 GSM",
    defaultFabricId: "french-terry-loopback",
    moqUnits: 50,
    sampleLeadDays: "10–12 days",
    bulkLeadDays: "25–32 days",
    samplePriceUsd: 68,
    imagePath: "/images/base-silhouettes/loopback-zip-hoodie.png",
    fitNotes:
      "Double-lined hood without drawstrings, 2x2 heavyweight rib cuffs, YKK metal hardware option.",
    customizableOptions: [
      "Brushed fleece or dry-hand French terry",
      "Custom metal zipper pulls",
      "Acid / enzyme wash finishes",
      "Chain-stitch or chenille applique",
    ],
  },
  {
    id: "resort-linen-shirt",
    slug: "resort-linen-shirt",
    name: "Camp-Collar Resort Shirt",
    category: "tops",
    silhouetteType: "Relaxed Woven Button-Up",
    gsmRange: "155–185 GSM",
    defaultFabricId: "european-flax-linen",
    moqUnits: 60,
    sampleLeadDays: "10–14 days",
    bulkLeadDays: "24–30 days",
    samplePriceUsd: 58,
    imagePath: "/images/base-silhouettes/resort-linen-shirt.png",
    fitNotes:
      "Clean French-seamed side construction, mother-of-pearl or corozo nut buttons, straight split hem.",
    customizableOptions: [
      "Corozo, shell, or custom engraved buttons",
      "All-over rotary or digital print",
      "Pre-washed zero-shrinkage finish",
      "Contrast collar / pocket piping",
    ],
  },
  {
    id: "pleated-wide-trouser",
    slug: "pleated-wide-trouser",
    name: "Double-Pleat Wide Trouser",
    category: "bottoms",
    silhouetteType: "Tailored Relaxed Chino / Trouser",
    gsmRange: "260–310 GSM",
    defaultFabricId: "organic-cotton-twill",
    moqUnits: 60,
    sampleLeadDays: "10–14 days",
    bulkLeadDays: "25–32 days",
    samplePriceUsd: 64,
    imagePath: "/images/base-silhouettes/pleated-wide-trouser.png",
    fitNotes:
      "Bound interior waistband, horn-effect buttons, deep front pleats, bar-tacked stress points.",
    customizableOptions: [
      "Half-elastic or tailored waistband",
      "Custom herringbone pocket bags",
      "Garment enzyme wash for soft handfeel",
      "Custom inseam & UK/CA/ZA size grading",
    ],
  },
];

export function getGarmentBySlug(slug: string): BaseGarment | undefined {
  return BASE_GARMENTS.find((g) => g.slug === slug || g.id === slug);
}
