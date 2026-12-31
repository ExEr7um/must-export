<script setup lang="ts">
import * as uiLocales from "@nuxt/ui/locale"

const { locale } = useI18n()
const head = useLocaleHead()

useHead(head)
</script>

<template>
  <UApp :locale="uiLocales[locale]"><NuxtPage /></UApp>
</template>
