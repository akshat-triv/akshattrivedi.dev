// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',
    '@nuxt/test-utils/module',
  ],

  ssr: true,

  app: {
    baseURL: '/',
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  runtimeConfig: {
    public: {
      siteUrl: 'https://akshattrivedi.dev',
    },
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
})
