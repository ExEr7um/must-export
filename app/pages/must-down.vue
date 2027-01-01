<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const sections = ["error", "empty", "save"] as const

useSeoMeta({
  description: () => t("seo.description"),
  ogDescription: () => t("seo.description"),
  ogTitle: () => t("seo.title"),
  title: () => t("seo.title"),
})

// The page is prerendered, so the check starts in the browser. The server sends the request to Must:
// from there a problem of the visitor's network does not look like an outage
const { data, refresh, status } = useLazyFetch("/api/status", { server: false })

const state = computed(() => {
  if (status.value === "error") return "failed"
  if (status.value !== "success" || !data.value) return "checking"

  return data.value.isUp ? "up" : "down"
})
</script>

<template>
  <ThePage>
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
            'text-warning': state === 'failed',
            'text-success': state === 'up',
          }"
          :name="
            {
              checking: 'i-lucide-loader-circle',
              down: 'i-lucide-circle-x',
              failed: 'i-lucide-circle-alert',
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
  </ThePage>
</template>

<i18n lang="yaml">
en:
  export: Export history
  refresh: Check again
  sections:
    empty:
      description: "This happens during outages. Do not sign out: some people could not sign in again after that."
      title: The list is empty
    error:
      description: This is an error on the server of Must, your phone is fine. Installing the app again does not help, you need to wait.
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
      description: The problem is on the side of Must, not in your internet. Export is not available now either.
      title: Must does not respond
    failed:
      description: Our server did not respond. Check your internet and try again.
      title: Could not check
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
      description: "Так бывает во время сбоев. Не выходите из аккаунта: некоторые пользователи потом не смогли войти снова."
      title: Список пуст
    error:
      description: Это ошибка на сервере Must, с вашим телефоном все в порядке. Переустановка приложения не поможет, нужно подождать.
      title: Ошибка 500, 502 или 504
    save:
      description: Сохраните ее, пока Must отвечает. В 2026 году сбои были в апреле, июле и декабре, иногда по несколько дней.
      title: Как не потерять историю
  seo:
    description: Проверьте, отвечает ли сейчас сервер Must (mustapp). Что значат ошибки 500, 502 и 504, почему приложение не загружается или показывает пустой список и как сохранить свою историю.
    title: "Must не работает: ошибка 500 и проверка сбоя сейчас"
  status:
    checking:
      description: Отправляем запрос на его сервер.
      title: Проверяем…
    down:
      description: Проблема на стороне Must, а не в вашем интернете. Экспорт сейчас тоже недоступен.
      title: Must не отвечает
    failed:
      description: Наш сервер не ответил. Проверьте интернет и попробуйте еще раз.
      title: Не удалось проверить
    up:
      description: Историю можно экспортировать. Если приложение все равно не загружается, попробуйте другую сеть.
      title: Must отвечает
  subtitle: Проверим прямо сейчас
  title: Must не работает?
</i18n>
