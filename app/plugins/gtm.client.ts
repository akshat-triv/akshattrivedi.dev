declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function pushPageView(path: string, title: string): void {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({
    event: 'page_view',
    page_path: path,
    page_title: title,
  })
}

export default defineNuxtPlugin(() => {
  const runtimeConfig = useRuntimeConfig()
  const gtmId = String(runtimeConfig.public.gtmId ?? '')

  if (import.meta.dev || !gtmId) {
    return
  }

  useHead({
    script: [
      {
        key: 'gtm',
        src: `https://www.googletagmanager.com/gtm.js?id=${gtmId}`,
        async: true,
        tagPosition: 'head',
      },
      {
        key: 'gtm-datalayer',
        innerHTML: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`,
        tagPosition: 'head',
      },
    ],
  })

  const router = useRouter()
  let isInitialNavigation = true

  router.afterEach((to) => {
    if (isInitialNavigation) {
      isInitialNavigation = false
      return
    }

    pushPageView(to.fullPath, document.title || to.fullPath)
  })
})
