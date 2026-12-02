import { codeToTokens } from 'shiki';
import { demoSource } from './demo-source';
import { InstallCommand } from './install-command';
import { ReportDemo } from './report-demo';
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from './ui/code-block';

function Monolith() {
  return (
    <svg className="brand-mark" viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <path className="monolith-body" fill="currentColor" d="M6 34H20V21H34V8H46V46H6Z"/>
      <path className="monolith-accent" fill="var(--accent)" d="M34 8H46V20H34Z"/>
    </svg>
  );
}

function ExternalArrow() {
  return <svg className="external-arrow" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false"><path d="M3 9L9 3M3 3H9V9" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default async function Page() {
  const { tokens } = await codeToTokens(demoSource, { lang: 'tsx', theme: 'vesper' });

  return (
    <main className="page">
      <article id="top" className="reading intro">
        <header className="header">
          <a href="#top" className="brand-link" aria-label="Stepper home">
            <Monolith/>
          </a>
        </header>
        <h1>Stepper is</h1>
        <ol className="definitions" type="a">
          <li>A composable navigation primitive for React.</li>
          <li>A way to move between states without prescribing what progress looks like.</li>
        </ol>
        <p>Built on React and Base UI, Stepper separates navigation from presentation. <strong>Your interface is yours.</strong> Keep state intact, even when an action is interrupted.</p>
        <nav className="links" aria-label="Project links">
          <a className="button light" href="#example">Try it</a>
          <a className="button quiet" href="#installation">Get started</a>
        </nav>
      </article>

      <section className="section" id="example" aria-labelledby="example-title">
        <div className="reading editorial-flow">
          <div className="editorial-pair">
            <div className="section-copy">
              <h2 id="example-title">Review an incident report</h2>
              <p>Select <strong>Start check</strong>, then <strong>Back to draft</strong>. Keep editing while the replay finishes.</p>
            </div>
            <ReportDemo />
          </div>
          <div className="editorial-pair">
            <div className="section-copy">
              <h2>How the check works</h2>
              <p>Your app owns the check and draft. <code>StepperPrevious</code> takes over navigation while <code>onBeforeNext</code> is waiting.</p>
            </div>
            <CodeBlock>
              <CodeBlockHeader>
                <CodeBlockTitle>report-demo.tsx <span className="source-label">· simplified</span></CodeBlockTitle>
                <CodeBlockActions>
                  <CodeBlockCopyButton value={demoSource} copyLabel="Copy demo excerpt" />
                </CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent aria-label="Demo source" data-language="tsx" wrap>
                {tokens.map((line, lineIndex) => (
                  <CodeBlockLine key={lineIndex}>
                    {line.map((token, tokenIndex) => (
                      <span key={tokenIndex} style={{ color: token.color }}>{token.content}</span>
                    ))}
                  </CodeBlockLine>
                ))}
              </CodeBlockContent>
            </CodeBlock>
          </div>
        </div>
      </section>

      <section className="section" id="installation" aria-labelledby="installation-title">
        <div className="reading editorial-pair">
          <div className="section-copy">
            <h2 id="installation-title">Install Stepper</h2>
            <p>Add <code>stepper.tsx</code> from the public registry in a project set up with shadcn. The report uses the V2 preview.</p>
          </div>
          <InstallCommand />
        </div>
      </section>

      <footer className="reading footer">
        <div className="footer-brand">
          <Monolith />
          <a href="https://github.com/francozeta/stepper/blob/main/LICENSE">MIT</a>
        </div>
        <nav aria-label="Project resources">
          <a href="https://francozeta-stepper.vercel.app/docs">Docs <ExternalArrow /></a>
          <a href="https://github.com/francozeta/stepper">GitHub <ExternalArrow /></a>
          <a href="https://francozeta.com">Franco Zeta <ExternalArrow/></a>
        </nav>
      </footer>
    </main>
  );
}
