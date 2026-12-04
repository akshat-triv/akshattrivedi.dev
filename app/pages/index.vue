<script setup lang="ts">
import { portfolio } from '~/data/portfolio'
import { socialLinks } from '~/data/social'
import { isChessSectionVisible } from '~/utils/chessMode'
import { DEFAULT_SITE_DESCRIPTION, SITE_NAME, SITE_URL, buildCanonicalUrl } from '~/utils/site'

const runtimeConfig = useRuntimeConfig()
const showChessSection = computed(() =>
  isChessSectionVisible(runtimeConfig.public.chessMode),
)

const description = portfolio.intro || DEFAULT_SITE_DESCRIPTION

usePageSeo({
  title: `${portfolio.name} · ${portfolio.role}`,
  description,
  path: '/',
  titleTemplate: false,
  ogType: 'website',
})

useHead({
  script: [
    {
      key: 'homepage-jsonld',
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${SITE_URL}/#website`,
            'name': SITE_NAME,
            'url': buildCanonicalUrl('/'),
            'description': description,
            'inLanguage': 'en',
          },
          {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            'name': portfolio.name,
            'jobTitle': portfolio.role,
            'url': buildCanonicalUrl('/'),
            'homeLocation': {
              '@type': 'Place',
              'name': portfolio.location,
            },
            'sameAs': socialLinks.map(link => link.href),
          },
        ],
      }),
    },
  ],
})
</script>

<template>
  <div class="home">
    <HomeHeroSection />
    <HomeHighlightedArticles />
    <HomeAboutSection />
    <HomeJourneySection />
    <LazyChessSection v-if="showChessSection" />
    <HomeContactSection />
  </div>
</template>
