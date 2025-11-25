/**
 * Custom DocItem Content Component
 * Wraps lesson pages with ContentTabs (Original, Summary, Personalized)
 *
 * Based on @docusaurus/theme-classic/src/theme/DocItem/Content
 */

import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { ThemeClassNames } from '@docusaurus/theme-common';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import Heading from '@theme/Heading';
import MDXContent from '@theme/MDXContent';
import type { Props } from '@theme/DocItem/Content';
import ContentTabs from '@site/src/components/ContentTabs';
import { useLocation } from '@docusaurus/router';

/**
 Title can be declared inside md content or declared through
 front matter and added manually. To make both cases consistent,
 the added title is added under the same div.markdown block
 See https://github.com/facebook/docusaurus/pull/4882#issuecomment-853021120

 We render a "synthetic title" if:
 - user doesn't ask to hide it with front matter
 - the markdown content does not already contain a top-level h1 heading
*/
function useSyntheticTitle(): string | null {
  const { metadata, frontMatter, contentTitle } = useDoc();
  const shouldRender =
    !frontMatter.hide_title && typeof contentTitle === 'undefined';
  if (!shouldRender) {
    return null;
  }
  return metadata.title;
}

/**
 * Determines if this page should have ContentTabs
 * Criteria: Must be a lesson page (not chapter README/index)
 */
function shouldShowContentTabs(pagePath: string, frontMatter: any): boolean {
  // Exclude chapter index/README pages
  if (pagePath.endsWith('/README') || pagePath.endsWith('/index')) {
    return false;
  }

  // Exclude quiz pages
  if (pagePath.includes('quiz') || frontMatter.title?.toLowerCase().includes('quiz')) {
    return false;
  }

  // Exclude preface and other special pages
  if (pagePath.includes('preface') || frontMatter.hide_content_tabs === true) {
    return false;
  }

  // Check if it's a lesson page (has lesson number in frontmatter)
  if (frontMatter.lesson !== undefined) {
    return true;
  }

  // Check if path looks like a lesson (has numbered file pattern)
  const lessonPattern = /\/\d{2}-[\w-]+\.md$/;
  return lessonPattern.test(pagePath);
}

export default function DocItemContent({ children }: Props): ReactNode {
  const syntheticTitle = useSyntheticTitle();
  const { metadata, frontMatter, contentTitle } = useDoc();
  const location = useLocation();

  // Determine if we should show tabs
  const showTabs = shouldShowContentTabs(metadata.source, frontMatter);

  // Original content (will be passed to Original tab)
  const originalContent = (
    <>
      {syntheticTitle && (
        <header>
          <Heading as="h1">{syntheticTitle}</Heading>
        </header>
      )}
      <MDXContent>{children}</MDXContent>
    </>
  );

  // If tabs should be shown, wrap with ContentTabs
  if (showTabs) {
    // Extract raw content for LLM processing
    // Note: In a real implementation, you might want to fetch the raw markdown
    // For now, we'll use a simplified approach
    const rawContent = extractRawContent(children);

    return (
      <div className={clsx(ThemeClassNames.docs.docMarkdown, 'markdown')}>
        <ContentTabs
          originalContent={originalContent}
          pagePath={location.pathname}
          rawContent={rawContent}
        />
      </div>
    );
  }

  // Otherwise, render normally (for chapter pages, quizzes, etc.)
  return (
    <div className={clsx(ThemeClassNames.docs.docMarkdown, 'markdown')}>
      {originalContent}
    </div>
  );
}

/**
 * Extract raw content from React children for LLM processing
 * This extracts plain text content from the rendered React tree
 */
function extractRawContent(children: ReactNode): string {
  function extractText(node: ReactNode): string {
    if (!node) return '';

    if (typeof node === 'string' || typeof node === 'number') {
      return String(node);
    }

    if (Array.isArray(node)) {
      return node.map(extractText).join(' ');
    }

    if (React.isValidElement(node)) {
      // Handle MDX components
      if (node.props?.children) {
        return extractText(node.props.children);
      }
    }

    return '';
  }

  const text = extractText(children);

  // Clean up the text (remove extra whitespace, etc.)
  return text
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(/\n\s*\n\s*\n+/g, '\n\n') // Normalize line breaks
    .trim();
}
