import { codeToTokens } from 'shiki';
import { reviewSource } from './review-source';
import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent } from './ui/code-block';

export async function ReviewSourceBlock() {
  const { tokens } = await codeToTokens(reviewSource, { lang: 'tsx', theme: 'github-dark' });
  return (
    <CodeBlock className="review-source" size="sm" role="group" aria-label="Stepper V2 implementation excerpt">
      <CodeBlockHeader>
        <CodeBlockTitle>code-review.tsx</CodeBlockTitle>
        <span className="source-label">Excerpt</span>
        <CodeBlockActions><CodeBlockCopyButton value={reviewSource} copyLabel="Copy V2 excerpt" /></CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap aria-label="Stepper V2 code excerpt">
        {tokens.map((line, i) => <span key={i}>{line.map((token, j) => <span key={j} style={{ color: token.color }}>{token.content}</span>)}{i < tokens.length - 1 ? '\n' : ''}</span>)}
      </CodeBlockContent>
    </CodeBlock>
  );
}
