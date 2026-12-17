import type { FaqItem } from "@/types/apparel";

export const FAQS: FaqItem[] = [
  {
    id: "moq-per-style",
    category: "MOQ & Pricing",
    question: "What is your Minimum Order Quantity (MOQ) for emerging brands?",
    answer:
      "For our Ready-to-Customize Base Silhouettes, MOQs start at 50–60 units per style (split across up to 4 sizes, e.g., S/M/L/XL). For 100% Custom Cut-and-Sew from your own tech pack, MOQs start at 100 units per style/colorway.",
  },
  {
    id: "sample-cost-refund",
    category: "Sampling",
    question: "How much do physical samples cost, and is the fee refundable?",
    answer:
      "Proto/fit samples range from $45 to $68 USD per garment depending on fabric weight and hardware, plus DHL/FedEx express shipping. 100% of your sample fee is credited back on your first bulk order of 100+ units.",
  },
  {
    id: "no-tech-pack",
    category: "Sampling",
    question: "Do I need a professional tech pack before requesting a quote?",
    answer:
      "No. You can pick one of our Base Silhouettes in the AI Studio or send reference photos, rough sketches, and target chest/length measurements using our downloadable Measurement Guide PDF. Our pattern team builds the production spec sheet for you.",
  },
  {
    id: "qc-standards",
    category: "Quality Control",
    question: "How do you guarantee stitching, sizing, and fabric quality remotely?",
    answer:
      "We inspect to AQL 2.5 export standards: fabrics are pre-shrunk and GSM-checked prior to cutting, seams are verified during in-line assembly, and you receive high-resolution Pre-Production Sample (PPS) photos plus a final AQL measurement report before shipment.",
  },
  {
    id: "shipping-uk-ca-za",
    category: "Shipping & Payments",
    question: "How do you ship to the UK, Canada, and South Africa?",
    answer:
      "Small-batch orders (50–300 units) typically ship via DHL Express or FedEx International Priority (4–8 business days door-to-door under DAP/DDP or FOB terms). Larger bulk shipments can move via Air Cargo or Sea Freight with full export documentation (Commercial Invoice, Packing List, HS codes, and Certificate of Origin).",
  },
  {
    id: "payment-terms",
    category: "Shipping & Payments",
    question: "What payment structure do you use for bulk production?",
    answer:
      "Standard terms are 50% deposit upon Pre-Production Sample (PPS) approval to lock fabric and production slot, and 50% balance upon passing final AQL 2.5 inspection prior to dispatch. We accept international wire (SWIFT/TT) and Wise Business.",
  },
];
