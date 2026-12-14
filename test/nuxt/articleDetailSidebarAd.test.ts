import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import type { BlogArticleDetail } from '../../app/utils/blog'
import ArticleDetailPage from '../../app/pages/blog/[...slug].vue'

const runtimeConfigState = vi.hoisted(() => ({
  adsMode: 'mock' as 'disabled' | 'mock' | 'live',
  adsenseClient: '',
  adsenseSidebarSlot: '',
}))

mockNuxtImport('useRuntimeConfig', () => {
  return () => ({
    app: {
      baseURL: '/',
    },
    public: {
      siteUrl: 'https://akshattrivedi.dev',
      get adsMode() {
        return runtimeConfigState.adsMode
      },
      get adsenseClient() {
        return runtimeConfigState.adsenseClient
      },
      get adsenseSidebarSlot() {
        return runtimeConfigState.adsenseSidebarSlot
      },
    },
  })
})

const fixtureArticle: BlogArticleDetail = {
  title: 'Building Reliable Vue Applications',
  description: 'Sample article for sidebar ad layout checks.',
  date: '2026-12-01',
  tags: ['Vue'],
  featured: false,
  draft: false,
  path: '/blog/building-reliable-vue-applications',
  image: {
    src: '/images/blog/building-reliable-vue-applications-cover.svg',
    alt: 'Abstract cover',
  },
  body: {
    type: 'root',
    children: [],
    toc: {
      links: [
        { id: 'one', text: 'One', depth: 2 },
        { id: 'two', text: 'Two', depth: 2 },
      ],
    },
  },
}

describe('Article detail page sidebar ad (mock mode)', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 1440,
    })
  })

  it('mounts the mock sidebar ad on the article page when adsMode is mock', async () => {
    runtimeConfigState.adsMode = 'mock'

    const wrapper = await mountSuspended(ArticleDetailPage, {
      props: {
        article: fixtureArticle,
        relatedArticles: [],
      },
    })

    expect(wrapper.find('[data-testid="article-page"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="article-sidebar-ad"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="article-toc"]').exists()).toBe(true)
  })

  it('hides the sidebar ad when adsMode is disabled', async () => {
    runtimeConfigState.adsMode = 'disabled'

    const wrapper = await mountSuspended(ArticleDetailPage, {
      props: {
        article: fixtureArticle,
        relatedArticles: [],
      },
    })

    expect(wrapper.find('[data-testid="article-sidebar-ad"]').exists()).toBe(false)
  })

  it('hides the sidebar ad when the article sets adsEnabled false', async () => {
    runtimeConfigState.adsMode = 'mock'

    const wrapper = await mountSuspended(ArticleDetailPage, {
      props: {
        article: {
          ...fixtureArticle,
          // Distinct path avoids useAsyncData cache from earlier cases.
          path: '/blog/ads-opt-out-article',
          adsEnabled: false,
        },
        relatedArticles: [],
      },
    })

    expect(wrapper.find('[data-testid="article-sidebar-ad"]').exists()).toBe(false)
  })
})
