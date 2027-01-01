<script setup lang="ts">
import type { ExportTarget } from "~/types/export"

import createExport from "~/exporters/index"
import { findBulkDays } from "~/utils/bulkDays"

const { t } = useI18n()
const localePath = useLocalePath()
const { name, url } = useSiteConfig()
const { error, isLoading, isMatched, load, posters, profile, progress, reset, titles } =
  useLibrary()

/** Dates in files without time are days in the time zone of the user */
const { timeZone } = new Intl.DateTimeFormat().resolvedOptions()

const form = useTemplateRef("form")
const target = shallowRef<ExportTarget>("trakt")
const isBulkOmitted = shallowRef(false)

useSeoMeta({
  description: () => t("seo.description"),
  ogDescription: () => t("seo.description"),
  ogTitle: () => t("seo.title"),
  title: () => t("seo.title"),
})

// Google takes the name of the site from here
useHead({
  script: [
    {
      innerHTML: { "@context": "https://schema.org", "@type": "WebSite", name, url },
      type: "application/ld+json",
    },
  ],
})

/** Returns to the form. The button with the focus disappears, so the field gets it */
async function returnToForm() {
  reset()
  await nextTick()
  form.value?.focus()
}

/** Copies keep all dates as they are */
const isCopy = computed(() => target.value === "json" || target.value === "csv")

const bulkDaysCount = computed(() => findBulkDays(titles.value ?? [], timeZone).size)

const result = computed(() => {
  if (!titles.value || !profile.value) return

  return createExport(target.value, {
    options: { isBulkOmitted: isBulkOmitted.value, timeZone },
    titles: titles.value,
    username: profile.value.username,
  })
})
</script>

<template>
  <ThePage :is-full-screen="!result" :posters :progress="isLoading ? progress : 1">
    <!-- Library -->
    <main v-if="titles && profile && result" class="grow space-y-10 py-8 sm:space-y-12 sm:py-10">
      <ProfileSummary :profile :titles @reset="returnToForm" />

      <div class="grid items-start gap-6 lg:grid-cols-[1fr_23rem] lg:gap-8">
        <div class="space-y-3">
          <ExportTargets v-model="target" />

          <USwitch
            v-if="bulkDaysCount > 0 && !isCopy"
            v-model="isBulkOmitted"
            class="flex-row-reverse justify-between gap-4 rounded-3xl bg-elevated p-5 sm:p-6"
            data-testid="bulk"
            :description="t('bulk.description', { count: bulkDaysCount }, bulkDaysCount)"
            :label="t('bulk.label')"
            size="xl"
            :ui="{
              description: 'text-sm font-medium text-pretty',
              label: 'text-lg font-bold tracking-tight text-highlighted',
              thumb: 'bg-white',
              wrapper: 'ms-0',
            }"
          />
        </div>

        <ExportFiles
          v-if="isMatched || isCopy"
          class="lg:sticky lg:top-6 lg:mt-13"
          :posters
          :result
          :target
        />

        <!-- Other services need IDs from TMDB -->
        <UAlert
          v-else
          :actions="[
            {
              color: 'warning',
              label: t('unmatched.reload'),
              onClick: () => load(profile!.username),
              variant: 'soft',
            },
          ]"
          class="lg:mt-13"
          color="warning"
          data-testid="unmatched-library"
          :description="t('unmatched.description')"
          icon="i-lucide-circle-alert"
          role="alert"
          :title="t('unmatched.title')"
          variant="soft"
        />
      </div>
    </main>

    <!-- First screen -->
    <main v-else class="flex grow flex-col">
      <div class="flex grow flex-col justify-center gap-8 py-8 lg:max-w-xl xl:max-w-2xl">
        <ProfileProgress v-if="isLoading && profile" :profile :progress />

        <template v-else>
          <div class="space-y-5">
            <h1
              class="text-4xl leading-[1.02] font-bold tracking-tighter text-balance sm:text-6xl xl:text-7xl"
            >
              <span class="block text-highlighted">{{ t("title") }}</span>
              <span class="block text-dimmed">{{ t("subtitle") }}</span>
            </h1>
            <p class="max-w-lg text-lg font-medium text-pretty text-muted sm:text-xl">
              {{ t("description") }}
            </p>
          </div>

          <ProfileForm ref="form" :is-loading @submit="load" />

          <UAlert
            v-if="error"
            :actions="
              error === 'failed'
                ? [
                    {
                      color: 'error',
                      label: t('errors.failed.check'),
                      to: localePath('must-down'),
                      variant: 'soft',
                    },
                  ]
                : []
            "
            color="error"
            data-testid="error"
            :description="t(`errors.${error}.description`)"
            icon="i-lucide-circle-alert"
            role="alert"
            :title="t(`errors.${error}.title`)"
            variant="soft"
          />
        </template>
      </div>

      <ExportQuestions class="py-6" />
    </main>
  </ThePage>
</template>

<i18n lang="yaml">
en:
  bulk:
    description: There is {count} day when you marked 10 or more movies and seasons. It looks like a transfer of an old list, not real watch dates. | There are {count} days when you marked 10 or more movies and seasons. It looks like a transfer of an old list, not real watch dates.
    label: Export bulk marks without a date
  description: Movies, series and ratings move to Trakt, Letterboxd and other services in a minute.
  errors:
    empty:
      description: There are no movies and series in it, so there is nothing to export.
      title: The profile is empty
    failed:
      check: Check whether Must is working
      description: Must did not respond. Load the profile again.
      title: The profile did not load
    notFound:
      description: Check the link or the username. You can copy the link from your profile in Must.
      title: There is no such profile
    private:
      description: Open the profile in the settings of Must and load it again.
      title: The profile is private
  seo:
    description: Export movies, series, ratings and reviews from the Must app (mustapp) to Trakt, Letterboxd, Simkl, Yamtrack, Ryot and IMDb format. Free, all you need is a link to a public profile.
    title: Export from Must to Trakt, Letterboxd and more
  subtitle: with every date
  title: Export your Must history
  unmatched:
    description: Files for services need IDs from TMDB, and the search there did not finish. You can already save the history as JSON or CSV.
    reload: Load again
    title: TMDB did not respond
ru:
  bulk:
    description: Есть {count} день, когда было отмечено 10 и больше фильмов и сезонов. Похоже на перенос старого списка, а не на настоящие даты просмотра. | Есть {count} дня, когда было отмечено 10 и больше фильмов и сезонов. Похоже на перенос старого списка, а не на настоящие даты просмотра. | Есть {count} дней, когда было отмечено 10 и больше фильмов и сезонов. Похоже на перенос старого списка, а не на настоящие даты просмотра.
    label: Экспортировать массовые отметки без даты
  description: Перенесите фильмы, сериалы и оценки в Trakt, Letterboxd и другие сервисы за минуту.
  errors:
    empty:
      description: В нем нет фильмов и сериалов, поэтому экспортировать нечего.
      title: Профиль пуст
    failed:
      check: Проверить, работает ли Must
      description: Must не ответил. Загрузите профиль еще раз.
      title: Не удалось загрузить профиль
    notFound:
      description: Проверьте ссылку или username. Ссылку можно скопировать в своем профиле в Must.
      title: Профиль не найден
    private:
      description: Откройте профиль в настройках Must и загрузите его еще раз.
      title: Профиль закрыт
  seo:
    description: Экспортируйте фильмы, сериалы, оценки и отзывы из приложения Must (mustapp) в Trakt, Letterboxd, Simkl, Yamtrack, Ryot и формат IMDb. Бесплатно, нужна только ссылка на открытый профиль.
    title: Экспорт из Must в Trakt, Letterboxd и другие сервисы
  subtitle: со всеми датами
  title: Экспортируйте историю из Must
  unmatched:
    description: Для файлов сервисов нужны ID из TMDB, а поиск там не завершился. Сохранить историю в JSON или CSV можно и сейчас.
    reload: Загрузить еще раз
    title: TMDB не ответил
</i18n>
