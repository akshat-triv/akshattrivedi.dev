import type { AdConsentServing } from './adConsent'

export const ADS_MODES = ['disabled', 'mock', 'live'] as const

export type AdsMode = (typeof ADS_MODES)[number]

export const DEFAULT_ADS_MODE: AdsMode = 'disabled'

/** CSS width of the article sidebar unit (300px). */
export const ARTICLE_SIDEBAR_AD_WIDTH_REM = '18.75rem'

/** Vertical size of the article sidebar unit (600px). */
export const ARTICLE_SIDEBAR_AD_HEIGHT_REM = '37.5rem'

/**
 * Matches the article sidebar CSS media query `min-width: 82.5rem`
 * (42rem content-width + 2 × (18.75rem / 300px + 1.5rem gutters)).
 * Do not use `var()` inside `@media` — browsers ignore those queries.
 */
export const ARTICLE_SIDEBAR_AD_MIN_VIEWPORT_REM = 82.5

/** Typical root font size used when converting rem thresholds to CSS pixels. */
export const ADS_ROOT_FONT_SIZE_PX = 16

export function parseAdsMode(value: unknown): AdsMode {
  if (value === 'mock' || value === 'live' || value === 'disabled') {
    return value
  }

  return DEFAULT_ADS_MODE
}

/** Per-article opt-out: missing/undefined defaults to enabled. */
export function isArticleAdsEnabled(article: { adsEnabled?: boolean | null }): boolean {
  return article.adsEnabled !== false
}

/** True for published article detail paths such as `/blog/my-slug`, not `/blog`. */
export function isArticleDetailPath(path: string): boolean {
  const normalized = ((path.split('?')[0] ?? '').split('#')[0] ?? '').replace(/\/+$/, '')
  if (!normalized.startsWith('/blog/')) {
    return false
  }

  const slug = normalized.slice('/blog/'.length)
  return slug.length > 0 && !slug.includes('..')
}

export function canFitArticleSidebarAd(
  viewportWidthPx: number,
  rootFontSizePx: number = ADS_ROOT_FONT_SIZE_PX,
): boolean {
  if (!Number.isFinite(viewportWidthPx) || viewportWidthPx <= 0) {
    return false
  }

  if (!Number.isFinite(rootFontSizePx) || rootFontSizePx <= 0) {
    return false
  }

  return viewportWidthPx >= ARTICLE_SIDEBAR_AD_MIN_VIEWPORT_REM * rootFontSizePx
}

export function normalizeAdSenseClient(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export function normalizeAdSenseSlot(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** Live serving requires a ca-pub- client and a non-empty slot id. */
export function hasAdSenseLiveConfig(client: unknown, slot: unknown): boolean {
  const normalizedClient = normalizeAdSenseClient(client)
  const normalizedSlot = normalizeAdSenseSlot(slot)
  return /^ca-pub-\d+$/.test(normalizedClient) && normalizedSlot.length > 0
}

/**
 * Whether the article page should mount the sidebar ad shell.
 * Mock: eligible articles. Live: eligible articles with valid public client/slot.
 * Viewport and consent are enforced inside the shell (not here).
 */
export function shouldShowArticleSidebarAdShell(options: {
  mode: unknown
  adsEnabled?: boolean | null
  client?: unknown
  slot?: unknown
}): boolean {
  if (!isArticleAdsEnabled(options)) {
    return false
  }

  const mode = parseAdsMode(options.mode)
  if (mode === 'mock') {
    return true
  }

  if (mode === 'live') {
    return hasAdSenseLiveConfig(options.client, options.slot)
  }

  return false
}

/** @deprecated Prefer shouldShowArticleSidebarAdShell (includes article opt-out). */
export function isAdsMockLayoutVisible(mode: unknown): boolean {
  return parseAdsMode(mode) === 'mock'
}

/**
 * Fail-closed gate for a future live AdSense request.
 * Does not load scripts by itself — callers must still respect consent.
 */
export function canRequestLiveArticleSidebarAd(options: {
  mode: unknown
  adsEnabled?: boolean | null
  client: unknown
  slot: unknown
  path?: string
  viewportWidthPx?: number | null
  /** Required for live requests. Missing/unknown/denied fails closed. */
  consentServing?: AdConsentServing | null
}): boolean {
  if (parseAdsMode(options.mode) !== 'live') {
    return false
  }

  if (!isArticleAdsEnabled(options)) {
    return false
  }

  if (options.path !== undefined && !isArticleDetailPath(options.path)) {
    return false
  }

  if (!hasAdSenseLiveConfig(options.client, options.slot)) {
    return false
  }

  if (
    options.viewportWidthPx !== undefined
    && options.viewportWidthPx !== null
    && !canFitArticleSidebarAd(options.viewportWidthPx)
  ) {
    return false
  }

  if (options.consentServing !== 'permitted') {
    return false
  }

  return true
}
