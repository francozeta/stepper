import Link from "next/link";

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { StepperHomeDemo } from "@/components/stepper-home-demo";
import { StepperLogo } from "@/components/stepper-logo";
import { controlledSnippet } from "@/lib/docs";
import { absoluteUrl, siteConfig } from "@/lib/site";

const registry = absoluteUrl(siteConfig.registryItem);
const installCommand = `npx shadcn@latest add ${registry}`;
const linkStyle = "underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4";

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

        <section
          aria-labelledby="install-heading"
          id="installation"
          className="grid scroll-mt-6 gap-5 border-t py-9 stepper-brand-rule lg:grid-cols-[minmax(0,0.45fr)_minmax(0,1fr)] lg:gap-12 lg:py-14"
        >
          <div className="grid content-start justify-items-start gap-2">
            <h2 id="install-heading" className="stepper-brand font-[Georgia,serif] text-4xl leading-none tracking-tight">
              Install
            </h2>
            <p className="text-sm text-muted-foreground">
              Adds <code className="font-mono text-xs text-foreground">stepper.tsx</code> to your app.
            </p>
            <Link href="/docs/installation" className={linkStyle + " inline-flex min-h-11 items-center text-sm"}>
              Installation guide
            </Link>
          </div>

          <div className="grid min-w-0 content-start gap-3">
            <CodeBlock size="sm" className="bg-card">
              <CodeBlockHeader className="border-b border-border px-3 py-1">
                <CodeBlockTitle className="font-mono">Terminal</CodeBlockTitle>
                <CodeBlockActions className="me-0">
                  <CodeBlockCopyButton value={installCommand} copyLabel="Copy install command" className="min-h-11 min-w-11" />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent aria-label="Install command" wrap className="px-3 py-3">
                {installCommand}
              </CodeBlockContent>
            </CodeBlock>

            <CodeBlock size="sm" className="bg-card">
              <CodeBlockHeader className="border-b border-border px-3 py-1">
                <CodeBlockTitle className="font-mono">setup-stepper.tsx</CodeBlockTitle>
                <CodeBlockActions className="me-0">
                  <CodeBlockCopyButton value={controlledSnippet} copyLabel="Copy example" className="min-h-11 min-w-11" />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent aria-label="Stepper usage example" className="max-h-64 px-3 py-3" lineNumbers>
                {controlledSnippet}
              </CodeBlockContent>
            </CodeBlock>

            <p className="text-xs leading-5 text-muted-foreground">
              The demo previews V2. The command installs the current registry release.
            </p>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t py-4 text-sm text-muted-foreground stepper-brand-rule">
          <div className="inline-flex min-h-11 items-center gap-2">
            <StepperLogo aria-hidden="true" className="stepper-brand h-4 w-auto" />
            <span className="font-medium text-foreground">Stepper</span>
            <span aria-hidden="true">/</span>
            <a className={linkStyle} href={siteConfig.repository + "/blob/main/LICENSE"}>MIT</a>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5">
            <Link href="/docs" className={linkStyle + " inline-flex min-h-11 items-center"}>Docs</Link>
            <Link href="/docs/changelog" className={linkStyle + " inline-flex min-h-11 items-center"}>Changelog</Link>
            <a href={siteConfig.repository} className={linkStyle + " inline-flex min-h-11 items-center"}>GitHub</a>
          </nav>
        </footer>
      </div>
    </main>
  );
}

export { StepperHome };
