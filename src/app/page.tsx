import { HeroBanner } from "@/components/sections/HeroBanner";
import { MilestonesStrip } from "@/components/sections/MilestonesStrip";
import { TwoTierModel } from "@/components/sections/TwoTierModel";
import { ProductRangeGrid } from "@/components/sections/ProductRangeGrid";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { GlobalPresence } from "@/components/sections/GlobalPresence";
import { QualityProof } from "@/components/sections/QualityProof";
import { PartnerCtaBanner } from "@/components/sections/PartnerCtaBanner";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <MilestonesStrip />
      <TwoTierModel />
      <ProductRangeGrid />
      <ProcessSteps />
      <GlobalPresence />
      <QualityProof />
      <PartnerCtaBanner />
      <FaqAccordion />
    </>
  );
}
