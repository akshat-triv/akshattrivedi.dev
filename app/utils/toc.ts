export const TOC_MIN_HEADINGS = 2

export interface TocHeading {
  id: string
  text: string
  depth: number
  children?: TocHeading[]
}

export interface TocLinkItem {
  id: string
  text: string
  depth: number
  href: string
}

export interface ContentToc {
  title?: string
  searchDepth?: number
  depth?: number
  links: TocHeading[]
}

/**
 * Flattens Content `body.toc.links` into keyboard-friendly anchor items.
 */
export function buildTocLinks(
  headings: TocHeading[] | undefined | null,
  maxDepth: number = 3,
): TocLinkItem[] {
  if (!headings?.length) {
    return []
  }

  const items: TocLinkItem[] = []

  for (const heading of headings) {
    if (heading.depth <= maxDepth && heading.id && heading.text) {
      items.push({
        id: heading.id,
        text: heading.text,
        depth: heading.depth,
        href: `#${heading.id}`,
      })
    }

    if (heading.children?.length) {
      items.push(...buildTocLinks(heading.children, maxDepth))
    }
  }

  return items
}

export function shouldShowToc(
  headings: TocHeading[] | undefined | null,
  minHeadings: number = TOC_MIN_HEADINGS,
): boolean {
  return buildTocLinks(headings).length >= minHeadings
}

export function getArticleTocLinks(
  toc: ContentToc | undefined | null,
  maxDepth: number = 3,
): TocLinkItem[] {
  return buildTocLinks(toc?.links, maxDepth)
}
