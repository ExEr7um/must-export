<script setup lang="ts">
import { FetchError } from "ofetch"

import { mustFetch } from "#shared/utils/must"
import { POPULAR_POSTERS } from "~/constants/posters"

const { t } = useI18n()
const localePath = useLocalePath()

const sections = ["error", "empty", "save"] as const

useSeoMeta({
  description: () => t("seo.description"),
  ogDescription: () => t("seo.description"),
  ogTitle: () => t("seo.title"),
  title: () => t("seo.title"),
})

// The page is prerendered, so the request goes from the browser of the visitor
const { data, refresh, status } = useLazyAsyncData(
  "mustStatus",
  async () => {
    try {
      // The official account of Must
      await mustFetch("/users/uri/must", { retry: 0, timeout: 15 * 1000 }) // 15 seconds
    } catch (error) {
      // Errors like 404 also mean that the server works
      return error instanceof FetchError && error.status && error.status < 500 ? "up" : "down"
    }

    return "up"
  },
  { server: false },
)

const state = computed(() =>
  status.value === "success" && data.value ? data.value : ("checking" as const),
)
</script>

<template>
  <div class="relative isolate flex min-h-dvh flex-col overflow-clip">
    <PosterWall class="absolute inset-x-0 top-0 -z-10 h-96 sm:h-112" :posters="POPULAR_POSTERS" />

    <UContainer class="flex w-full max-w-7xl grow flex-col">
      <TheHeader />

      <TheSheet class="mt-40 sm:mt-52">
        <main class="grow space-y-10 py-8 sm:space-y-14 sm:py-12">
          <h1 class="text-4xl leading-[1.02] font-bold tracking-tighter text-balance sm:text-6xl">
            <span class="block text-highlighted">{{ t("title") }}</span>
            <span class="block text-dimmed">{{ t("subtitle") }}</span>
          </h1>

          <!-- Status -->
          <div
            aria-live="polite"
            class="flex flex-col gap-6 rounded-3xl bg-elevated p-6 sm:flex-row sm:items-center sm:p-8"
            data-testid="status"
          >
            <UIcon
              class="size-12 shrink-0"
              :class="{
                'animate-spin text-muted': state === 'checking',
                'text-error': state === 'down',
                'text-success': state === 'up',
              }"
              :name="
                {
                  checking: 'i-lucide-loader-circle',
                  down: 'i-lucide-circle-x',
                  up: 'i-lucide-circle-check',
                }[state]
              "
            />
            <div class="grow space-y-1">
              <p class="text-2xl font-bold tracking-tight text-highlighted">
                {{ t(`status.${state}.title`) }}
              </p>
              <p class="max-w-2xl font-medium text-pretty text-muted">
                {{ t(`status.${state}.description`) }}
              </p>
            </div>
            <div class="flex shrink-0 flex-wrap gap-2">
              <UButton
                v-if="state === 'up'"
                data-testid="export"
                :label="t('export')"
                size="xl"
                :to="localePath('index')"
              />
              <UButton
                class="bg-accented"
                color="neutral"
                data-testid="refresh"
                :disabled="state === 'checking'"
                :label="t('refresh')"
                size="xl"
                variant="soft"
                @click="refresh()"
              />
            </div>
          </div>

          <!-- Explanations -->
          <div class="grid gap-x-10 gap-y-8 md:grid-cols-3">
            <section v-for="section in sections" :key="section" class="space-y-2">
              <h2 class="text-xl font-bold tracking-tight text-balance text-highlighted">
                {{ t(`sections.${section}.title`) }}
              </h2>
              <p class="font-medium text-pretty text-muted">
                {{ t(`sections.${section}.description`) }}
              </p>
            </section>
          </div>
        </main>
        <TheFooter />
      </TheSheet>
    </UContainer>
  </div>
</template>

<i18n lang="yaml">
en:
  export: Export history
  refresh: Check again
  sections:
    empty:
      description: This happens during outages. Just do not sign out, some people could not sign in again after that.
      title: The list is empty
    error:
      description: The server of Must broke, not your phone. Installing the app again does not help, you can only wait.
      title: Error 500, 502 or 504
    save:
      description: Save it while Must responds. In 2026 it was down in April, July and December, sometimes for days.
      title: How not to lose the history
  seo:
    description: Check whether the server of Must (mustapp) responds right now. What errors 500, 502 and 504 mean, why the app does not load or shows an empty list, and how to save your history.
    title: Is Must down? Error 500 and a live check
  status:
    checking:
      description: Sending a request to its server.
      title: Checking…
    down:
      description: If other sites open, the problem is most likely in Must itself. Export does not work now either.
      title: Must does not respond
    up:
      description: You can export your history. If the app still does not load, try another network.
      title: Must responds
  subtitle: Let's check right now
  title: Must is not working?
ru:
  export: Экспортировать историю
  refresh: Проверить еще раз
  sections:
    empty:
      description: Так бывает во время сбоев. Только не выходи из аккаунта, некоторые потом не смогли войти обратно.
      title: Список пуст
    error:
      description: Сломался сервер Must, а не твой телефон. Переустановка не поможет, остается только ждать.
      title: Ошибка 500, 502 или 504
    save:
      description: Сохрани ее, пока Must отвечает. В 2026 году он падал в апреле, июле и декабре, иногда на несколько дней.
      title: Как не потерять историю
  seo:
    description: Проверь, отвечает ли сейчас сервер Must (mustapp). Что значат ошибки 500, 502 и 504, почему приложение не загружается или показывает пустой список и как сохранить свою историю.
    title: "Must не работает: ошибка 500 и проверка сбоя сейчас"
  status:
    checking:
      description: Отправляем запрос на его сервер.
      title: Проверяем…
    down:
      description: Если другие сайты открываются, дело, скорее всего, в самом Must. Экспорт сейчас тоже не сработает.
      title: Must не отвечает
    up:
      description: Историю можно экспортировать. Если приложение все равно не загружается, попробуй другую сеть.
      title: Must отвечает
  subtitle: Проверим прямо сейчас
  title: Must не работает?
</i18n>
