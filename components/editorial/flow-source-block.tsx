import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { codeToTokens } from "shiki";
import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent } from "./ui/code-block";

export async function FlowSourceBlock() {
  const source = await readFile(join(process.cwd(), "components/stepper-home-demo.tsx"), "utf8");
  const start = source.indexOf(" : <StepperNext");
  const closing = source.indexOf("</StepperNext>", start);
  if (start < 0 || closing < 0) throw new Error("Demo navigation excerpt not found");
  const end = closing + "</StepperNext>".length;
  const excerpt = source.slice(start + 3, end).replace(/^ {8}/gm, "");
  const { tokens } = await codeToTokens(excerpt, { lang: "tsx", theme: "github-dark" });
  return (
    <CodeBlock size="sm" role="group" aria-label="Workspace demo source">
      <CodeBlockHeader>
        <CodeBlockTitle>stepper-home-demo.tsx</CodeBlockTitle>
        <span className="source-label">Excerpt</span>
        <CodeBlockActions><CodeBlockCopyButton value={excerpt} copyLabel="Copy navigation excerpt" /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap aria-label="Navigation excerpt">
        {tokens.map((line, i) => <span key={i}>{line.map((token, j) => <span key={j} style={{ color: token.color }}>{token.content}</span>)}{i < tokens.length - 1 ? "\n" : ""}</span>)}
      </CodeBlockContent>
      <details className="flow-source-details">
        <summary>Full example</summary>
        <CodeBlockActions><CodeBlockCopyButton value={source} copyLabel="Copy full demo source" /></CodeBlockActions>
        <CodeBlockContent aria-label="Full example source">{source}</CodeBlockContent>
      </details>
    </CodeBlock>
  );
}
