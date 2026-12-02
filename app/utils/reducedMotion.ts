export function getPrefersReducedMotion(
  mediaQueryList: Pick<MediaQueryList, 'matches'> | null | undefined,
): boolean {
  return Boolean(mediaQueryList?.matches)
}
