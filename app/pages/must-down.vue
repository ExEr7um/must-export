<script setup lang="ts">
import { FetchError } from "ofetch"

import { mustFetch } from "#shared/utils/must"
import { POPULAR_POSTERS } from "~/constants/posters"

const { t } = useI18n()
const localePath = useLocalePath()

const sections = ["error", "empty", "often", "save"] as const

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
            <UButton
              class="shrink-0 justify-center"
              color="neutral"
              data-testid="refresh"
              :disabled="state === 'checking'"
              :label="t('refresh')"
              size="xl"
              :ui="{ base: 'bg-accented' }"
              variant="soft"
              @click="refresh()"
            />
          </div>

          <!-- Explanations -->
          <div class="grid gap-x-12 gap-y-10 md:grid-cols-2">
            <section v-for="section in sections" :key="section" class="space-y-2">
              <h2 class="text-2xl font-bold tracking-tight text-balance text-highlighted">
                {{ t(`sections.${section}.title`) }}
              </h2>
              <p class="font-medium text-pretty text-muted">
                {{ t(`sections.${section}.description`) }}
              </p>
            </section>
          </div>

          <UButton class="h-14 px-8 text-lg" :label="t('export')" :to="localePath('index')" />
        </main>
        <TheFooter />
      </TheSheet>
    </UContainer>
  </div>
</template>

<i18n lang="yaml">
en:
  export: Export my history
  refresh: Check again
  sections:
    empty:
      description: During an outage the app may load forever or say that the list is empty. Do not sign out and do not delete the app, some people could not sign in again after that. Wait until the check above shows that Must responds, and open the list again.
      title: Must does not load or the list is empty
    error:
      description: Errors 500, 502, 503 and 504 come from the server of Must. It is broken, overloaded or did not respond in time. Your phone and account have nothing to do with it, and installing the app again does not help.
      title: What error 500 in Must means
    often:
      description: In reviews of the app people wrote about outages in April, July and December 2026, some of them lasted for days. Nobody knows when the next one comes, so it is better to save the history while everything works.
      title: How often Must is down
    save:
      description: While Must does not respond, export does not work either, because the history is stored only on its servers. When it is back, save the history to a file for Trakt, Letterboxd or another service. You do not need to sign in, the username of a public profile is enough.
      title: How to save your Must history
  seo:
    description: Check whether the server of Must (mustapp) responds right now. What errors 500, 502 and 504 mean, why the app does not load or shows an empty list, and how to save your history.
    title: Is Must down? Error 500 and a live check
  status:
    checking:
      description: The browser is sending a request to the server of Must.
      title: Checking…
    down:
      description: The server returned an error or did not respond. If other sites open, the problem is most likely on the side of Must.
      title: Must does not respond
    up:
      description: The server works, so the history can be exported. If the app still does not load, try another network.
      title: Must responds
  subtitle: Let's check right now
  title: Must is not working?
ru:
  export: Экспортировать историю
  refresh: Проверить еще раз
  sections:
    empty:
      description: Во время сбоя приложение может бесконечно загружаться или писать, что список пуст. Не выходи из аккаунта и не удаляй приложение, некоторые после этого не смогли войти обратно. Подожди, пока проверка выше покажет, что Must отвечает, и открой список снова.
      title: Must не загружается или список пуст
    error:
      description: Ошибки 500, 502, 503 и 504 приходят с сервера Must. Он сломался, перегружен или не успел ответить. Телефон и аккаунт тут ни при чем, и переустановка приложения не поможет.
      title: Что значит ошибка 500 в Must
    often:
      description: В отзывах на приложение писали о сбоях в апреле, июле и декабре 2026 года, некоторые длились несколько дней. Когда будет следующий, неизвестно, поэтому историю лучше сохранить, пока все работает.
      title: Как часто Must не работает
    save:
      description: Пока Must не отвечает, экспорт тоже не работает, потому что история хранится только на его серверах. Когда он снова заработает, сохрани ее в файл для Trakt, Letterboxd или другого сервиса. Входить в аккаунт не нужно, хватит username открытого профиля.
      title: Как сохранить историю из Must
  seo:
    description: Проверь, отвечает ли сейчас сервер Must (mustapp). Что значат ошибки 500, 502 и 504, почему приложение не загружается или показывает пустой список и как сохранить свою историю.
    title: "Must не работает: ошибка 500 и проверка сбоя сейчас"
  status:
    checking:
      description: Браузер отправляет запрос на сервер Must.
      title: Проверяем…
    down:
      description: Сервер вернул ошибку или не ответил. Если другие сайты открываются, дело, скорее всего, на стороне Must.
      title: Must не отвечает
    up:
      description: Сервер работает, историю можно экспортировать. Если приложение все равно не загружается, попробуй другую сеть.
      title: Must отвечает
  subtitle: Проверим прямо сейчас
  title: Must не работает?
</i18n>
