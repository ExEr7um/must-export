<script setup lang="ts">
import type { NuxtError } from "nuxt/app"

import { en, ru } from "@nuxt/ui/locale"

const { error } = defineProps<{
  /** Why the page did not open */
  error: NuxtError
}>()

const { locale, t } = useI18n()
const localePath = useLocalePath()

const message = computed(() => (error.status === 404 ? "notFound" : "failed"))

useHead({ htmlAttrs: { lang: locale }, title: () => t(`${message.value}.title`) })
</script>

<template>
  <UApp :locale="{ en, ru }[locale]">
    <ThePage is-full-screen>
      <main class="flex grow flex-col justify-center gap-8 py-8 lg:max-w-xl xl:max-w-2xl">
        <h1
          class="text-4xl leading-[1.02] font-bold tracking-tighter text-balance sm:text-6xl xl:text-7xl"
        >
          <span class="block text-highlighted">{{ t(`${message}.title`) }}</span>
          <span class="block text-dimmed">{{ t(`${message}.subtitle`) }}</span>
        </h1>
        <UButton
          class="h-14 justify-center px-8 text-lg sm:self-start"
          data-testid="home"
          :label="t('home')"
          @click="clearError({ redirect: localePath('index') })"
        />
      </main>
    </ThePage>
  </UApp>
</template>

<i18n lang="yaml">
en:
  failed:
    subtitle: try again a bit later
    title: Something broke
  home: To the start page
  notFound:
    subtitle: but export is still here
    title: No such page
ru:
  failed:
    subtitle: попробуйте чуть позже
    title: Что-то сломалось
  home: На главную
  notFound:
    subtitle: зато есть экспорт
    title: Такой страницы нет
</i18n>
