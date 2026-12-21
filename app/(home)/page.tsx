import type { Metadata } from "next";
import EditorialHome from "@/components/editorial/home";

export const metadata: Metadata = {
  title: { absolute: "Stepper — Composable navigation for React" },
  description: "Build onboarding, checkout, and multi-step forms with interruption-aware navigation and your own interface.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <EditorialHome />;
}
