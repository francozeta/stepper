import { Demo } from './demo';
import { demoSource } from './demo-source';
import { codeToTokens } from 'shiki';
import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent, CodeBlockLine } from './ui/code-block';
import { InstallCommand } from './install-command';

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

      <section className="section" id="example" aria-label="Interactive demo">
        <div className="reading editorial-flow">
          <div className="editorial-pair">
            <p>Type a note title, press <strong>Continue</strong>, then choose <strong>Review</strong> while it’s still waiting. You’ll skip Visibility without losing your draft.</p>
            <div className="workspace">
              <div className="workspace-header">Notes</div>
              <Demo />
            </div>
          </div>
          <div className="editorial-pair">
            <p><code>onBeforeNext</code> lets your app check whether to advance. Calling <code>{"setValue('review')"}</code> moves straight to Review, so the pending check can’t send you to Visibility afterward.</p>
            <CodeBlock className="source-code">
              <CodeBlockHeader>
                <CodeBlockTitle>demo.tsx <span className="source-label">· excerpt</span></CodeBlockTitle>
                <CodeBlockActions><CodeBlockCopyButton value={demoSource} copyLabel="Copy demo excerpt" /></CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent aria-label="Demo source" data-language="tsx">{tokens.map((line, i) => <CodeBlockLine key={i}>{line.length ? line.map((token,j) => <span key={j} style={{color:token.color}}>{token.content}</span>) : null}</CodeBlockLine>)}</CodeBlockContent>
            </CodeBlock>
          </div>
        </div>
      </section>

      <section className="section" id="installation" aria-label="Installation">
        <div className="reading editorial-pair">
          <p>In a project already set up with shadcn, this command adds <code>stepper.tsx</code> from the public registry. The demo above uses the V2 preview.</p>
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
