import { APP_BASE_URL, SITE_URL, resolvePublicAssetSrc } from './app/utils/site'
import { THEME_BOOTSTRAP_SCRIPT } from './app/utils/theme'

const GTM_ID = process.env.NUXT_PUBLIC_GTM_ID || 'GTM-PF2QNLSW'

function publicHref(path: string): string {
  return resolvePublicAssetSrc(path, APP_BASE_URL)
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/fonts',
    '@nuxt/test-utils/module',
  ],

  ssr: true,
  devtools: { enabled: true },

  app: {
    // See APP_BASE_URL / SITE_URL in app/utils/site.ts (custom domain root).
    baseURL: APP_BASE_URL,
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        {
          name: 'theme-color',
          content: '#0f6b5c',
          media: '(prefers-color-scheme: light)',
        },
        {
          name: 'theme-color',
          content: '#12151b',
          media: '(prefers-color-scheme: dark)',
        },
        { name: 'author', content: 'Akshat Trivedi' },
        { property: 'og:site_name', content: 'Akshat Trivedi' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: publicHref('/favicon.svg') },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: publicHref('/favicon-32x32.png') },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: publicHref('/favicon-16x16.png') },
        { rel: 'shortcut icon', href: publicHref('/favicon.ico') },
        { rel: 'apple-touch-icon', sizes: '180x180', href: publicHref('/apple-touch-icon.png') },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: 'Akshat Trivedi · Blog RSS',
          href: publicHref('/rss.xml'),
        },
      ],
      script: [
        {
          key: 'theme-bootstrap',
          innerHTML: THEME_BOOTSTRAP_SCRIPT,
          tagPosition: 'head',
        },
        ...(process.env.NODE_ENV === 'production' && GTM_ID
          ? [
              {
                key: 'gtm',
                src: `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`,
                async: true,
                tagPosition: 'head' as const,
              },
              {
                key: 'gtm-datalayer',
                innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`,
                tagPosition: 'head' as const,
              },
            ]
          : []),
      ],
    },
  },

  css: [
    '~/assets/scss/main.scss',
    'animate.css',
  ],

  content: {
    build: {
      markdown: {
        toc: {
          depth: 2,
          searchDepth: 2,
        },
        highlight: {
          theme: {
            default: 'github-light',
            dark: 'github-dark',
          },
        },
      },
    },
  },

  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      gtmId: GTM_ID,
    },
  },

  compatibilityDate: '2024-11-01',

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: [
        '/',
        '/blog',
        '/sitemap.xml',
        '/robots.txt',
        '/rss.xml',
      ],
    },
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  fonts: {
    families: [
      {
        name: 'Outfit',
        provider: 'google',
        weights: [500, 600, 700],
        global: true,
      },
      {
        name: 'Figtree',
        provider: 'google',
        weights: [400, 500, 600, 700],
        global: true,
      },
    ],
    defaults: {
      weights: [400, 700],
      styles: ['normal'],
      subsets: ['latin'],
    },
  },
})
