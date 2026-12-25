import { APP_BASE_URL, SITE_URL, resolvePublicAssetSrc } from './app/utils/site'
import { THEME_BOOTSTRAP_SCRIPT } from './app/utils/theme'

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
        {
          'key': 'umami',
          'src': 'https://cloud.umami.is/script.js',
          'defer': true,
          'data-website-id': '90c820af-4b0e-40fc-868b-e36cb838cfd6',
        },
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
      // Shared Supabase project URL (auth + Edge Functions host).
      supabaseUrl: '',
      // Shared publishable anon key — never a service-role key.
      supabaseAnonKey: '',
      // Article engagement Edge Function base, e.g.
      // https://<project-ref>.supabase.co/functions/v1/article-engagement
      engagementApiBaseUrl: '',
      // Newsletter Edge Function base, e.g.
      // https://<project-ref>.supabase.co/functions/v1/newsletter
      // Empty hides subscribe UI and blocks unsubscribe API calls.
      newsletterApiBaseUrl: '',
      // disabled | mock | live — production stays disabled until release approval.
      chessMode: 'disabled',
      // disabled | mock | live — AdSense sidebar; default off until Phase 6.
      adsMode: 'disabled',
      // Public AdSense publisher id (ca-pub-…). Empty until Phase 6 activation.
      adsenseClient: '',
      // Article left-rail display slot id. Empty until Phase 6 activation.
      adsenseSidebarSlot: '',
      // Live HTTP adapter. Example:
      // https://<project-ref>.supabase.co/functions/v1/chess-server
      chessApiBaseUrl: '',
      // Legacy chess-only publishable key; prefer supabaseAnonKey when set.
      chessApiAnonKey: '',
      // Client polling while the live section is visible (0 disables).
      chessPollIntervalMs: 30_000,
    },
  },

  experimental: {
    defaults: {
      nuxtLink: {
        trailingSlash: 'append',
      },
    },
  },

  compatibilityDate: '2024-11-01',

  nitro: {
    prerender: {
      crawlLinks: true,
      routes: [
        '/',
        '/blog',
        '/privacy-policy',
        '/terms-of-use',
        '/auth/callback',
        '/newsletter/unsubscribe',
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
