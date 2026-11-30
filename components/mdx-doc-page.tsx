import type { Metadata } from "next";
import type { TableOfContents } from "fumadocs-core/toc";
import { Rss } from "lucide-react";
import { notFound } from "next/navigation";

import { CopyButton } from "@/components/copy-button";
import { DocsPageActions } from "@/components/docs-page-actions";
import { PageHeader } from "@/components/docs-content";
import {
  DocsMobileTableOfContents,
  DocsTableOfContents,
  DocsTocProvider,
} from "@/components/docs-toc";
import { Button } from "@/components/ui/button";
import { source } from "@/lib/source";
import { mdxComponents } from "@/mdx-components";

type DocFrontmatter = {
  badge?: string;
  copyCopiedLabel?: string;
  copyImport?: string;
  copyLabel?: string;
  description?: string;
  eyebrow?: string;
  rss?: boolean;
  title: string;
  toc?: TableOfContents;
};

function getDoc(slug: string[]) {
  const page = source.getPage(slug);

  if (!page) {
    notFound();
  }

  return page;
}

function getCopyImportAction(data: DocFrontmatter) {
  return data.copyImport ? (
    <CopyButton
      value={data.copyImport}
      label={data.copyLabel ?? "Copy"}
      copiedLabel={data.copyCopiedLabel ?? "Copied"}
      hideLabelOnMobile={false}
      variant="outline"
      size="sm"
      className="rounded-none! border-border bg-background text-foreground hover:bg-muted hover:text-foreground"
    />
  ) : null;
}

function createDocMetadata(slug: string[] = []): Metadata {
  const page = source.getPage(slug);

  if (!page) {
    return {};
  }

  return {
    title: page.data.title,
    description: page.data.description,
  };
}

function MdxDocPage({ slug = [] }: { slug?: string[] }) {
  const page = getDoc(slug);
  const data = page.data as DocFrontmatter;
  const MDX = page.data.body;
  const toc = data.toc ?? [];
  const action = (
    <>
      <DocsPageActions slug={slug} title={data.title} />
      {data.rss ? (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="rounded-none! border-border bg-background text-foreground hover:bg-muted hover:text-foreground"
        >
          <a href="/rss.xml">
            <Rss data-icon="inline-start" />
            RSS
          </a>
        </Button>
      ) : null}
      {getCopyImportAction(data)}
    </>
  );

  return (
    <DocsTocProvider toc={toc}>
      <DocsMobileTableOfContents />
      <div className="mx-auto w-full max-w-[82rem] px-5 py-7 sm:px-8 sm:py-10 lg:px-12">
        <div className="grid min-w-0 gap-10 xl:grid-cols-[minmax(0,48rem)_10rem] xl:gap-12">
            <main
              data-docs-content
              className="flex w-full min-w-0 max-w-full flex-col gap-9 text-foreground"
            >
              <PageHeader
                title={data.title}
                description={data.description ?? ""}
                action={action}
              />
              <div className="flex flex-col gap-10">
                <MDX components={mdxComponents} />
              </div>
            </main>
            <DocsTableOfContents />
        </div>
      </div>
    </DocsTocProvider>
  );
}

export { createDocMetadata, MdxDocPage };
