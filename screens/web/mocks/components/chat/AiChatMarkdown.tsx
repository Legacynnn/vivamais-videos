import { Fragment, type ReactNode } from 'react';

import { cn } from '@vivamais/web-ui/lib/utils';

export type AiChatMarkdownProps = {
  content: string;
  className?: string;
  variant?: 'assistant' | 'user';
};

const inline = (text: string): ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : <Fragment key={index}>{part}</Fragment>,
  );

export function AiChatMarkdown({ content, className }: AiChatMarkdownProps) {
  const blocks = content.trim().split(/\n{2,}/);
  return (
    <div
      className={cn(
        'text-xs leading-relaxed text-zinc-800',
        '[&_p]:mb-2 [&_p]:last:mb-0',
        '[&_strong]:font-semibold [&_strong]:text-zinc-900',
        '[&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-4',
        '[&_li]:mb-0.5',
        className,
      )}
    >
      {blocks.map((block, index) => {
        const lines = block.split('\n');
        const bullets = lines.filter((line) => /^\s*[-*] /.test(line));
        const head = bullets.length && !/^\s*[-*] /.test(lines[0]) ? lines[0] : null;
        if (bullets.length) {
          return (
            <Fragment key={index}>
              {head ? <p>{inline(head)}</p> : null}
              <ul>{bullets.map((line, item) => <li key={item}>{inline(line.replace(/^\s*[-*] /, ''))}</li>)}</ul>
            </Fragment>
          );
        }
        return <p key={index}>{inline(block)}</p>;
      })}
    </div>
  );
}
