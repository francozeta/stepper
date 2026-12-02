import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: 'Stepper — Navigation, not a layout.',
  description: 'A composable, interruption-aware navigation primitive for React.',
  robots: { index: false, follow: false },
};
export default function Layout({ children }: {children: React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
