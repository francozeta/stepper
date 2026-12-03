import type { Metadata } from "next";
import EditorialHome from "@/components/editorial/home";

export const metadata: Metadata = {
  title: { absolute: "Stepper — Navigation, not a layout." },
  description: "A composable navigation primitive for React. Move between states without prescribing what progress looks like.",
};

export default function HomePage() {
  return <EditorialHome />;
}
