import type { ProcessStage } from "@/types/apparel";

export const PROCESS_STAGES: ProcessStage[] = [
  {
    stageNumber: "01",
    id: "pattern-sourcing",
    title: "Pattern & Fabric Sourcing",
    duration: "Days 1–4",
    summary:
      "We convert your tech pack, reference garment, or chosen base silhouette into graded CAD patterns and lock mill swatches.",
    deliverables: [
      "CAD pattern drafting & size grading (XS–XXL)",
      "Physical fabric & trim lab-dip approval",
      "Bill of Materials (BOM) & landed cost sheet",
    ],
    qcGate: "Fabric GSM, shade continuity, and shrinkage check before cutting.",
  },
  {
    stageNumber: "02",
    id: "proto-fit-sample",
    title: "Proto & Fit Sampling",
    duration: "Days 5–12",
    summary:
      "Our sample room cuts and sews your physical prototype in the actual production fabric for fit and wash testing.",
    deliverables: [
      "1–2 physical fit samples dispatched via DHL Express",
      "Full Point-of-Measure (POM) spec sheet with tolerances",
      "1 round of pattern revisions included",
    ],
    qcGate: "Master patternmaker sign-off against buyer measurement chart.",
  },
  {
    stageNumber: "03",
    id: "bulk-cut-sew",
    title: "Bulk Cutting, Sewing & Branding",
    duration: "Days 13–28",
    summary:
      "Once the Pre-Production Sample (PPS) is signed off, fabric is relaxed for 24h, layered, cut, printed/embroidered, and stitched on dedicated lines.",
    deliverables: [
      "In-line sewing checks at every 20% production milestone",
      "Custom woven labels, hangtags & polybagging",
      "Weekly WhatsApp photo/video floor updates",
    ],
    qcGate: "In-line SPI (stitches per inch), seam strength & print wash-fastness.",
  },
  {
    stageNumber: "04",
    id: "aql-qc-export",
    title: "AQL 2.5 Inspection & Export",
    duration: "Days 29–32",
    summary:
      "Every garment undergoes thread trimming, needle detection, steam pressing, and AQL 2.5 random audit before export packing.",
    deliverables: [
      "Detailed AQL 2.5 inspection report with photos",
      "Commercial Invoice, Packing List & Certificate of Origin",
      "Door-to-door Air Express (DHL/FedEx) or Sea Freight handoff",
    ],
    qcGate: "100% measurement spot-check, carton drop test & humidity-sealed packing.",
  },
];
