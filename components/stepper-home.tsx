import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Stepper, StepperList, StepperItem, StepperTrigger, StepperIndicator, StepperLabel, StepperSeparator, StepperContent, StepperPrevious, StepperNext } from "@/components/ui/stepper";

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
const principles = [
  ["Compose the presentation.", "Use a numbered rail, a progress meter, or your own interface. The workflow stays the same."],
  ["Respect the latest intent.", "A newer navigation request can supersede a pending guard. Your application owns validation and external side effects."],
  ["Own the source.", "One editable file, typed React APIs, Base UI composition and your existing shadcn theme."],
] as const;
const resources = [
  ["Anatomy", "Learn how the parts fit together.", "/drafts/anatomy"],
  ["Interactions", "Explore focus, interruption and spatial stability.", "/drafts/interactions"],
  ["API reference", "Props, hooks and navigation contracts.", "/docs/api"],
  ["Styling", "Compose with your own tokens and layout.", "/docs/styling"],
] as const;

const anatomySteps = [{ value: "account" }, { value: "details" }, { value: "review" }] as const;

function HomeAnatomy() {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card p-4 sm:p-7">
      <Stepper steps={anatomySteps} defaultValue="details" className="gap-5">
        <div className="grid grid-cols-3 gap-1 pb-1 text-center font-mono text-[11px] text-[var(--stepper-brand)]" aria-hidden="true">
          {["Indicator", "Trigger", "Label"].map(label => <span key={label} className="grid justify-items-center gap-1">{label}<span className="h-4 w-px bg-[var(--stepper-brand)]/50" /></span>)}
        </div>
        <StepperList aria-label="Stepper anatomy" className="[&>li]:min-w-0">
          {anatomySteps.map(({ value }, i) => (
            <StepperItem key={value} value={value} defaultTrigger={false} separator={false}>
              <StepperTrigger>
                <StepperIndicator className={i === 0 ? "outline outline-offset-2 outline-[var(--stepper-brand)]/60" : undefined}/>
                <StepperLabel className={i === 2 ? "underline decoration-[var(--stepper-brand)] decoration-dotted underline-offset-4" : undefined}>{["Account","Details","Review"][i]}</StepperLabel>
              </StepperTrigger>
              {i < 2 && <StepperSeparator />}
            </StepperItem>
          ))}
        </StepperList>
        <div className="grid min-w-0 gap-1">
          <span className="font-mono text-[11px] text-[var(--stepper-brand)]" aria-hidden="true">Panel</span>
          {anatomySteps.map(({value}, i) => <StepperContent key={value} value={value} aria-label={["Account","Details","Review"][i]} className="border border-dashed border-[var(--stepper-brand)]/40 bg-background text-sm">{["Create your account.","Enter your details.","Review your setup."][i]}</StepperContent>)}
        </div>
        <div className="flex items-center justify-between gap-2"><StepperPrevious>Back</StepperPrevious><StepperNext>Continue</StepperNext></div>
      </Stepper>
    </div>
  );
}

function StepperHome() {
  return (
    <main className="stepper-editorial min-h-dvh px-5 text-foreground sm:px-8">
      <div className="mx-auto w-full max-w-5xl">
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

        <section aria-labelledby="home-title" className="grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:items-center lg:gap-12">
          <div className="grid min-w-0 gap-5">
            <h1 id="home-title" className="stepper-brand max-w-lg text-balance font-[Georgia,serif] text-[clamp(3rem,7vw,5.25rem)] font-normal leading-[0.98] tracking-[-0.055em]">Make progress feel natural.</h1>
            <p className="max-w-md text-pretty text-base leading-7 text-muted-foreground">A composable React stepper for multi-step forms and workflows. One shared state, your own interface.</p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <a href="#installation" className="inline-flex min-h-10 items-center stepper-brand-action rounded-full px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-4">Get started</a>
              <Link href="/docs/stepper" className={linkStyle}>Documentation</Link>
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

        <section aria-labelledby="anatomy-heading" className="stepper-brand-rule grid gap-5 border-t py-9 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8">
          <div className="grid content-start gap-2">
            <h2 id="anatomy-heading" className="text-xl font-medium tracking-tight">Anatomy</h2>
            <p className="text-sm leading-6 text-muted-foreground">Compose the actual trigger, indicator, label, connector and panel.</p>
            <Link href="/docs/stepper" className={linkStyle + " w-fit text-sm"}>Component API</Link>
          </div>
          <HomeAnatomy />
        </section>

        <section aria-labelledby="principles-heading" className="grid gap-5 stepper-brand-rule border-t py-9">
          <h2 id="principles-heading" className="text-xl font-medium tracking-tight">Composition</h2>
          <dl className="grid gap-5 sm:grid-cols-3">
            {principles.map(([title, description]) => (
              <div key={title} className="grid content-start gap-2">
                <dt className="text-sm font-medium">{title}</dt>
                <dd className="text-sm leading-6 text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="resources-heading" className="grid gap-5 stepper-brand-rule border-t py-9">
          <h2 id="resources-heading" className="text-xl font-medium tracking-tight">Documentation</h2>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
            {resources.map(([title, description, href]) => (
              <Link key={href} href={href} className="group grid gap-1 bg-background p-4 hover:bg-muted/40 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px]">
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
