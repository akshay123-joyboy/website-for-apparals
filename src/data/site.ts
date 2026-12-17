export const SITE_CONFIG = {
  brandName: "Meridian Atelier",
  tagline: "Small-Batch Cut & Sew Export Manufacturing",
  factoryLocation: "Tiruppur & Bengaluru Corridor, India",
  exportMarkets: [
    { code: "UK", name: "United Kingdom", transitAir: "4–6 days via DHL/FedEx" },
    { code: "CA", name: "Canada", transitAir: "5–7 days via DHL/FedEx" },
    { code: "ZA", name: "South Africa", transitAir: "5–8 days via DHL/FedEx" },
  ],
  contact: {
    email: "exports@example-atelier.com",
    whatsappNumber: "+919000000000",
    whatsappDisplay: "+91 90000 00000",
    whatsappUrl:
      "https://wa.me/919000000000?text=Hi%20Meridian%20Atelier%2C%20I%20would%20like%20to%20discuss%20a%20sample%20or%20bulk%20apparel%20order.",
    responseSla: "24-Hour Quote Turnaround",
  },
  standards: {
    qcStandard: "AQL 2.5 Final Inspection",
    incoterms: ["FOB", "CIF", "DAP / DDP (Air Courier)"],
    samplePolicy:
      "Sample fee is 100% credited back toward your first bulk production invoice (100+ units).",
  },
} as const;
