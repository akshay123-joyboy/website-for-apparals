export type GarmentCategory = "tops" | "bottoms" | "one-pieces";

export interface BaseGarment {
  id: string;
  slug: string;
  name: string;
  category: GarmentCategory;
  silhouetteType: string;
  gsmRange: string;
  defaultFabricId: string;
  moqUnits: number;
  sampleLeadDays: string;
  bulkLeadDays: string;
  samplePriceUsd: number;
  imagePath: string;
  fitNotes: string;
  customizableOptions: string[];
}

export interface FabricSpec {
  id: string;
  slug: string;
  name: string;
  composition: string;
  weaveType: string;
  gsm: string;
  shrinkageRate: string;
  swatchImagePath: string;
  bestFor: string[];
  certifications: string[];
  description: string;
}

export interface ProcessStage {
  stageNumber: string;
  id: string;
  title: string;
  duration: string;
  summary: string;
  deliverables: string[];
  qcGate: string;
}

export interface FaqItem {
  id: string;
  category: "MOQ & Pricing" | "Sampling" | "Quality Control" | "Shipping & Payments";
  question: string;
  answer: string;
}

export type TryOnJobStatus =
  | "starting"
  | "in_queue"
  | "processing"
  | "completed"
  | "failed";

export interface TryOnStartResponse {
  jobId: string;
  outputUrl?: string;
  remainingRuns: number;
  resetAtIso: string;
}

export interface TryOnStatusResponse {
  jobId: string;
  status: TryOnJobStatus;
  outputUrls: string[];
  errorMessage?: string;
}

export interface RfqSubmissionResult {
  referenceId: string;
  submittedAtIso: string;
  message: string;
}
