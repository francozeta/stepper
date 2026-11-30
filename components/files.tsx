'use client';

import { cva } from 'class-variance-authority';
import { ChevronRight, FileIcon, FolderIcon, FolderOpen } from 'lucide-react';
import { type HTMLAttributes, type ReactElement, type ReactNode, useState } from 'react';

import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

const itemVariants = cva(
  'flex min-h-7 flex-row items-center gap-2 px-2 py-1 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&_svg]:size-3.5 [&_svg]:shrink-0',
);

export function Files({ className, ...props }: HTMLAttributes<HTMLDivElement>): ReactElement {
  return (
    <div className={cn('not-prose border border-border bg-background p-2', className)} {...props}>
      {props.children}
    </div>
  );
}

export interface FileProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  icon?: ReactNode;
}

export interface FolderProps extends HTMLAttributes<HTMLDivElement> {
  name: string;

  disabled?: boolean;

  /**
   * Open folder by default
   *
   * @defaultValue false
   */
  defaultOpen?: boolean;
}

export function File({
  name,
  icon = <FileIcon className="text-muted-foreground" />,
  className,
  ...rest
}: FileProps): ReactElement {
  return (
    <div className={cn(itemVariants({ className }))} {...rest}>
      {icon}
      {name}
    </div>
  );
}

export function Folder({ name, defaultOpen = false, ...props }: FolderProps): ReactElement {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Collapsible open={open} onOpenChange={setOpen} {...props}>
      <CollapsibleTrigger className={cn(itemVariants({ className: 'w-full text-left' }))}>
        <ChevronRight
          className={cn(
            'text-muted-foreground transition-transform',
            open && 'rotate-90 text-muted-foreground',
          )}
        />
        {open ? (
          <FolderOpen className="text-muted-foreground" />
        ) : (
          <FolderIcon className="text-muted-foreground" />
        )}
        {name}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="ms-3 flex flex-col border-l border-border ps-2">
          {props.children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
