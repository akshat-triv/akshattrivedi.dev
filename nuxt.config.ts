import { THEME_BOOTSTRAP_SCRIPT } from './app/utils/theme'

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
    baseURL: '/',
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
      script: [
        {
          key: 'theme-bootstrap',
          innerHTML: THEME_BOOTSTRAP_SCRIPT,
          tagPosition: 'head',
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
          depth: 3,
          searchDepth: 3,
        },
      },
    },
  },

  runtimeConfig: {
    public: {
      siteUrl: 'https://akshattrivedi.dev',
    },
  },

  compatibilityDate: '2024-11-01',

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
