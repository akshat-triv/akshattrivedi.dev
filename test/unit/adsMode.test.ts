import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ADS_MODE,
  canFitArticleSidebarAd,
  canRequestLiveArticleSidebarAd,
  hasAdSenseLiveConfig,
  isAdsMockLayoutVisible,
  isArticleAdsEnabled,
  isArticleDetailPath,
  parseAdsMode,
  shouldShowArticleSidebarAdShell,
} from '../../app/utils/adsMode'

describe('adsMode', () => {
  it('defaults unknown values to disabled', () => {
    expect(DEFAULT_ADS_MODE).toBe('disabled')
    expect(parseAdsMode(undefined)).toBe('disabled')
    expect(parseAdsMode('')).toBe('disabled')
    expect(parseAdsMode('on')).toBe('disabled')
  })

  it('accepts the supported public modes', () => {
    expect(parseAdsMode('disabled')).toBe('disabled')
    expect(parseAdsMode('mock')).toBe('mock')
    expect(parseAdsMode('live')).toBe('live')
  })

  it('treats missing adsEnabled as enabled and false as opt-out', () => {
    expect(isArticleAdsEnabled({})).toBe(true)
    expect(isArticleAdsEnabled({ adsEnabled: true })).toBe(true)
    expect(isArticleAdsEnabled({ adsEnabled: false })).toBe(false)
    expect(isArticleAdsEnabled({ adsEnabled: null })).toBe(true)
  })

  it('recognizes article detail paths only', () => {
    expect(isArticleDetailPath('/blog/my-article')).toBe(true)
    expect(isArticleDetailPath('/blog/my-article?utm=1')).toBe(true)
    expect(isArticleDetailPath('/blog/my-article#section')).toBe(true)
    expect(isArticleDetailPath('/blog/my-article/')).toBe(true)
    expect(isArticleDetailPath('/blog')).toBe(false)
    expect(isArticleDetailPath('/blog/')).toBe(false)
    expect(isArticleDetailPath('/')).toBe(false)
    expect(isArticleDetailPath('/privacy-policy')).toBe(false)
  })

  it('requires a wide viewport for the 300×600 rail', () => {
    expect(canFitArticleSidebarAd(1319)).toBe(false)
    expect(canFitArticleSidebarAd(1320)).toBe(true)
    expect(canFitArticleSidebarAd(1440)).toBe(true)
    expect(canFitArticleSidebarAd(0)).toBe(false)
    expect(canFitArticleSidebarAd(Number.NaN)).toBe(false)
  })

  it('requires a valid ca-pub client and non-empty slot for live config', () => {
    expect(hasAdSenseLiveConfig('', '')).toBe(false)
    expect(hasAdSenseLiveConfig('ca-pub-8568794476723955', '')).toBe(false)
    expect(hasAdSenseLiveConfig('pub-8568794476723955', '7389068560')).toBe(false)
    expect(hasAdSenseLiveConfig('ca-pub-8568794476723955', '7389068560')).toBe(true)
  })

  it('shows the shell for mock, or live when client/slot are configured', () => {
    expect(shouldShowArticleSidebarAdShell({ mode: 'mock' })).toBe(true)
    expect(shouldShowArticleSidebarAdShell({ mode: 'mock', adsEnabled: false })).toBe(false)
    expect(shouldShowArticleSidebarAdShell({ mode: 'disabled' })).toBe(false)
    expect(shouldShowArticleSidebarAdShell({ mode: 'live' })).toBe(false)
    expect(shouldShowArticleSidebarAdShell({
      mode: 'live',
      client: 'ca-pub-8568794476723955',
      slot: '7389068560',
    })).toBe(true)
    expect(shouldShowArticleSidebarAdShell({
      mode: 'live',
      client: 'ca-pub-8568794476723955',
      slot: '7389068560',
      adsEnabled: false,
    })).toBe(false)
    expect(isAdsMockLayoutVisible('mock')).toBe(true)
  })

  it('fails closed for live ad requests without mode, ids, route, width, or consent', () => {
    const valid = {
      mode: 'live',
      client: 'ca-pub-8568794476723955',
      slot: '7389068560',
      path: '/blog/example',
      viewportWidthPx: 1440,
      consentServing: 'permitted' as const,
    }

    expect(canRequestLiveArticleSidebarAd(valid)).toBe(true)
    expect(canRequestLiveArticleSidebarAd({ ...valid, mode: 'mock' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, mode: 'disabled' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, adsEnabled: false })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, client: '' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, slot: '' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, path: '/blog' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, path: '/' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, viewportWidthPx: 1000 })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, consentServing: 'unknown' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({ ...valid, consentServing: 'denied' })).toBe(false)
    expect(canRequestLiveArticleSidebarAd({
      mode: valid.mode,
      client: valid.client,
      slot: valid.slot,
      path: valid.path,
      viewportWidthPx: valid.viewportWidthPx,
    })).toBe(false)
  })
})
