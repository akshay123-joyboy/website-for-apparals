export const SITE_CONFIG = {
  brandName: "Dignity",
  tagline: "Manufacturing Casual Wear",
  factoryLocation: "Tirupur, Tamil Nadu, India",
  exportMarkets: [
    { code: "UK", name: "United Kingdom", transitAir: "4–6 days via DHL/FedEx" },
    { code: "CA", name: "Canada", transitAir: "5–7 days via DHL/FedEx" },
    { code: "ZA", name: "South Africa", transitAir: "5–8 days via DHL/FedEx" },
  ],
  contact: {
    email: "murali@dignityapparel.in",
    whatsappNumber: "+919655612429",
    whatsappDisplay: "+91 96556 12429",
    whatsappUrl:
      "https://wa.me/919655612429?text=Hi%20Dignity%2C%20I%20would%20like%20to%20discuss%20a%20sample%20or%20bulk%20casual%20wear%20order.",
    responseSla: "24-Hour Quote Turnaround",
  },
  standards: {
    qcStandard: "AQL 2.5 Final Inspection",
    incoterms: ["FOB", "CIF", "DAP / DDP (Air Courier)"],
    samplePolicy:
      "Sample fee is 100% credited back toward your first bulk production invoice (100+ units).",
  },
} as const;
