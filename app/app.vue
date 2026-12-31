<script setup lang="ts">
import * as uiLocales from "@nuxt/ui/locale"

const { locale } = useI18n()
const { name, url } = useSiteConfig()
const head = useLocaleHead()

useHead(head)
useSeoMeta({
  ogImage: () => `${url}/og/${locale.value}.jpg`,
  ogSiteName: name,
  ogType: "website",
  twitterCard: "summary_large_image",
})
</script>

<template>
  <UApp :locale="uiLocales[locale]"><NuxtPage /></UApp>
</template>
