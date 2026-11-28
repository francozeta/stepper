import type { Metadata } from "next";
import { StepperAnatomyLab } from "@/components/stepper-anatomy-lab";

export const metadata: Metadata = {
  title: "Presentation boundary - Stepper",
  description: "Experimental progress compositions without a visual root.",
  robots: { index: false, follow: false },
};

export default function AnatomyLabPage() {
  return <StepperAnatomyLab />;
}
