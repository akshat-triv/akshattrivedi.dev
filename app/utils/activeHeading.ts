export interface HeadingViewportPosition {
  id: string
  top: number
}

/**
 * Picks the active TOC heading from viewport tops.
 * The last heading that has crossed `offsetPx` from the top wins.
 * Near the document bottom, the final heading is selected.
 */
export function resolveActiveHeadingId(
  positions: HeadingViewportPosition[],
  options: {
    offsetPx?: number
    scrollY?: number
    viewportHeight?: number
    documentHeight?: number
  } = {},
): string | null {
  if (positions.length === 0) {
    return null
  }

  const offsetPx = options.offsetPx ?? 120
  const scrollY = options.scrollY ?? 0
  const viewportHeight = options.viewportHeight ?? 0
  const documentHeight = options.documentHeight ?? 0

  if (
    documentHeight > 0
    && viewportHeight + scrollY >= documentHeight - 4
  ) {
    return positions[positions.length - 1]?.id ?? null
  }

  let current: string | null = positions[0]?.id ?? null

  for (const position of positions) {
    if (position.top <= offsetPx) {
      current = position.id
    }
  }

  return current
}
