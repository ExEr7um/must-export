<script setup lang="ts">
const { t } = useI18n()
const { locale, locales, setLocale } = useI18n({ useScope: "global" })

const otherLocales = computed(() => locales.value.filter(({ code }) => code !== locale.value))
</script>

<template>
  <header class="flex h-20 items-center justify-between">
    <div
      class="flex items-center gap-2.5 rounded-full bg-default/70 py-1.5 pr-5 pl-1.5 backdrop-blur-xl"
    >
      <TheLogo class="size-8" />
      <span class="text-lg font-bold tracking-tight text-highlighted">Must Export</span>
    </div>

    <div class="flex items-center rounded-full bg-default/70 p-1.5 backdrop-blur-xl">
      <UButton color="neutral" external label="API" to="/api/docs" variant="ghost" />
      <UButton
        v-for="{ code } in otherLocales"
        :key="code"
        :aria-label="t('language')"
        class="uppercase"
        color="neutral"
        data-testid="locale"
        :label="code"
        variant="ghost"
        @click="setLocale(code)"
      />
      <UColorModeButton :aria-label="t('colorMode')" />
    </div>
  </header>
</template>

<i18n lang="yaml">
en:
  colorMode: Switch theme
  language: Русский язык
ru:
  colorMode: Сменить тему
  language: English language
</i18n>
