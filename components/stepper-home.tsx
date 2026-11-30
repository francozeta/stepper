import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { CodeBlockCommand } from "@/components/code-block-command";
import { CopyButton } from "@/components/copy-button";
import { StepperHomeDemo } from "@/components/stepper-home-demo";
import { StepperLogo } from "@/components/stepper-logo";
import { controlledSnippet } from "@/lib/docs";
import { absoluteUrl, siteConfig } from "@/lib/site";

const registry = absoluteUrl(siteConfig.registryItem);
const installCommands = {
  pnpm: `pnpm dlx shadcn@latest add ${registry}`,
  npm: `npx shadcn@latest add ${registry}`,
  bun: `bunx shadcn@latest add ${registry}`,
};
const linkStyle = "underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4";
const resources = [
  ["Composition", "Explore the component anatomy.", "/docs/stepper"],
  ["Interactions", "Explore focus, interruption and spatial stability.", "/drafts/interactions"],
  ["API reference", "Props, hooks and navigation contracts.", "/docs/api"],
  ["Styling", "Compose with your own tokens and layout.", "/docs/styling"],
] as const;

function StepperHome() {
  return (
    <main className="stepper-editorial min-h-dvh px-5 text-foreground sm:px-8">
      <div className="mx-auto w-full max-w-[76rem]">
        <header className="flex flex-wrap items-center justify-between gap-4 stepper-brand-rule border-b py-5">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4">
            <StepperLogo className="stepper-brand h-7 w-auto" />
            Stepper
          </Link>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link href="/docs" className={linkStyle}>Docs</Link>
            <Link href="/docs/changelog" className={linkStyle}>Changelog</Link>
            <a href={siteConfig.repository} className={linkStyle}>GitHub</a>
          </nav>
        </header>

        <section aria-labelledby="home-title" className="grid gap-8 py-8 sm:py-12 lg:gap-10">
          <div className="stepper-specimen-heading relative grid min-w-0 gap-5 border-b border-[var(--stepper-brand)]/25 pb-7 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.38fr)] sm:items-end sm:gap-8">
            <h1 id="home-title" className="stepper-brand min-w-0 font-[Georgia,serif] text-[clamp(3.1rem,8.8vw,8rem)] font-normal leading-[0.91] tracking-[-0.065em]">Progress is<br/><em className="font-normal">not a shape.</em></h1>
            <div className="grid content-end gap-4 pb-1">
            <p className="max-w-md text-pretty text-base leading-7 text-muted-foreground">A composable React stepper. One workflow, your own interface.</p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <a href="#installation" className="inline-flex min-h-10 items-center stepper-brand-action rounded-full px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-4">Get started</a>
              <Link href="/docs/stepper" className={linkStyle}>Documentation</Link>
            </div>
            </div>
          </div>
          <StepperHomeDemo />
        </section>

        <section aria-labelledby="install-heading" id="installation" className="scroll-mt-6 grid gap-5 stepper-brand-rule border-t py-9 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8">
          <div className="grid content-start gap-2">
            <h2 id="install-heading" className="text-xl font-medium tracking-tight">Installation</h2>
            <p className="text-sm leading-6 text-muted-foreground">The shadcn registry copies the source into your project. Start with TypeScript, Node.js 22+, Tailwind CSS v4 and an existing shadcn configuration.</p>
            <Link href="/docs/installation" className={linkStyle + " w-fit text-sm"}>Installation guide</Link>
          </div>
          <div className="grid min-w-0 gap-3">
            <CodeBlockCommand {...installCommands} className="rounded-lg" />
            <p className="text-xs leading-5 text-muted-foreground">This preview demonstrates upcoming V2 behavior. The command installs the currently published registry. Base Nova and Radix Nova are tested; other presets are not yet verified.</p>
          </div>
        </section>

        <section aria-labelledby="usage-heading" className="grid gap-5 stepper-brand-rule border-t py-9 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8">
          <div className="grid content-start gap-2">
            <h2 id="usage-heading" className="text-xl font-medium tracking-tight">Usage</h2>
            <p className="text-sm leading-6 text-muted-foreground">Copy this client component and render it in your page. The explicit step IDs infer the allowed values; change the import to match your UI alias.</p>
            <p className="text-sm leading-6 text-muted-foreground">Your app owns the form data, validation, permissions and final submission.</p>
            <Link href="/docs/api" className={linkStyle + " w-fit text-sm"}>Read the API reference</Link>
          </div>
          <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
              <span className="font-mono text-xs text-muted-foreground">setup-stepper.tsx</span>
              <CopyButton value={controlledSnippet} label="Copy example" iconOnly />
            </div>
            <pre tabIndex={0} aria-label="Complete Stepper usage example" className="overflow-x-auto p-4 font-mono text-xs leading-6 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"><code>{controlledSnippet}</code></pre>
          </div>
        </section>

        <section aria-labelledby="resources-heading" className="grid gap-5 stepper-brand-rule border-t py-9">
          <h2 id="resources-heading" className="text-xl font-medium tracking-tight">Documentation</h2>
          <div className="grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-y-0">
            {resources.map(([title, description, href]) => (
              <Link key={href} href={href} className="group grid gap-1 p-4 hover:bg-card/60 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]">
                <span className="flex items-center justify-between gap-3 text-sm font-medium">{title}<ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" /></span>
                <span className="text-sm leading-6 text-muted-foreground">{description}</span>
              </Link>
            ))}
          </div>
          <Link href="/docs" className={linkStyle + " w-fit text-sm"}>Full documentation</Link>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-6 text-xs text-muted-foreground">
          <p>Open source · MIT · Built by <a className={linkStyle} href="https://francozeta.com">Franco Zeta</a></p>
          <a className={linkStyle} href={siteConfig.repository}>Source on GitHub</a>
        </footer>
      </div>
    </main>
  );
}

export { StepperHome };
