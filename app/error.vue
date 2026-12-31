<script setup lang="ts">
import type { NuxtError } from "nuxt/app"

import * as uiLocales from "@nuxt/ui/locale"

import { POPULAR_POSTERS } from "~/constants/posters"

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
  <UApp :locale="uiLocales[locale]">
    <div class="relative isolate flex min-h-dvh flex-col overflow-clip">
      <PosterWall
        class="absolute inset-x-0 top-0 -z-10 h-dvh lg:left-1/2 lg:h-[calc(100dvh-4rem)] lg:mask-b-from-80% lg:mask-l-from-65% lg:mask-l-to-100%"
        :posters="POPULAR_POSTERS"
      />

      <UContainer class="flex w-full max-w-7xl grow flex-col">
        <TheHeader />

        <TheSheet class="mt-[34dvh] lg:mt-0" is-mobile-only>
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
          <TheFooter />
        </TheSheet>
      </UContainer>
    </div>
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
    subtitle: попробуй чуть позже
    title: Что-то сломалось
  home: На главную
  notFound:
    subtitle: зато есть экспорт
    title: Такой страницы нет
</i18n>
