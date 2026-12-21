import { CodeBlock, CodeBlockActions, CodeBlockCopyButton } from './ui/code-block';
import { siteConfig } from '@/lib/site';

const installTool = 'pnpm';
const registryOrigin = siteConfig.registryOrigin;
const registryPath = siteConfig.registryItem;
const installArguments = 'dlx shadcn@latest add';
const installCommand = `${installTool} ${installArguments} ${registryOrigin}${registryPath}`;
const productionPrompt = `Integrate Stepper using the public shadcn registry. The V2 npm beta is not published.

Read the repository instructions. Confirm pnpm and shadcn are configured, then run:
${installCommand}

Inspect the installed stepper.tsx and dependencies. Show the diff before replacing existing source. Reuse the app’s UI and keep drafts, validation, and submission app-owned.

Test focus, keyboard navigation, back/next, and retained drafts. Run project checks and summarize the diff. Do not merge, deploy or publish.`;

export function InstallCommand() {
  return (
    <CodeBlock className="install-code" size="sm">
      <div className="install-row">
        <code className="install-command" dir="ltr">
          <span className="install-program">{installTool}</span>{' '}{installArguments}{' '}
          {registryOrigin}<wbr />{registryPath}
        </code>
        <CodeBlockActions>
          <CodeBlockCopyButton value={installCommand} copyLabel="Copy pnpm command" />
        </CodeBlockActions>
      </div>
      <div className="install-row install-prompt">
        <details className="install-prompt-details">
          <summary>Agent prompt</summary>
          <p className="install-prompt-text">{productionPrompt}</p>
        </details>
        <CodeBlockActions>
          <CodeBlockCopyButton value={productionPrompt} copyLabel="Copy production prompt" />
        </CodeBlockActions>
      </div>
    </CodeBlock>
  );
}
