<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const { locale, locales, setLocale } = useI18n({ useScope: "global" })

const otherLocales = computed(() => locales.value.filter(({ code }) => code !== locale.value))
</script>

<template>
  <header class="flex h-20 items-center justify-between">
    <NuxtLink
      class="flex items-center gap-2.5 rounded-full bg-default/70 py-1.5 pr-5 pl-1.5 backdrop-blur-xl"
      :to="localePath('index')"
    >
      <TheLogo class="size-8" />
      <span class="text-lg font-bold tracking-tight text-highlighted">Must Export</span>
    </NuxtLink>

    <div class="flex items-center rounded-full bg-default/70 p-1.5 backdrop-blur-xl">
      <UButton
        v-for="{ code } in otherLocales"
        :key="code"
        :aria-label="t('language')"
        class="size-8 justify-center px-0 uppercase"
        color="neutral"
        data-testid="locale"
        :label="code"
        variant="ghost"
        @click="setLocale(code)"
      />
      <UColorModeButton :aria-label="t('colorMode')" />
      <UButton
        aria-label="GitHub"
        color="neutral"
        icon="i-simple-icons-github"
        target="_blank"
        to="https://github.com/ExEr7um/must-export"
        variant="ghost"
      />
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
