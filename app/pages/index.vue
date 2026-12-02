<script setup lang="ts">
import { portfolio } from '~/data/portfolio'
import { DEFAULT_SITE_DESCRIPTION } from '~/utils/site'

usePageSeo({
  title: `${portfolio.name} · ${portfolio.role}`,
  description: portfolio.intro || DEFAULT_SITE_DESCRIPTION,
  path: '/',
  titleTemplate: false,
  ogType: 'website',
})
</script>

<template>
  <div class="home">
    <HomeHeroSection />
    <HomeHighlightedArticles />
    <HomeAboutSection />
    <HomeJourneySection />
    <HomeContactSection />
  </div>
</template>
