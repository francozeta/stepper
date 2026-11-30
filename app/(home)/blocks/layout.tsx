import type { ReactNode } from "react";

export default function ResearchLayout({ children }: { children: ReactNode }) {
  return <div className="dark min-h-dvh bg-background text-foreground">{children}</div>;
}
