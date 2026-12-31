<script setup lang="ts">
import type { ExportTarget } from "~/types/export"

import { POPULAR_POSTERS } from "~/constants/posters"
import createExport from "~/exporters/index"
import { findBulkDays } from "~/utils/bulkDays"

const { t } = useI18n()
const localePath = useLocalePath()
const { name, url } = useSiteConfig()
const { error, isLoading, load, posters, profile, progress, reset, titles } = useLibrary()

/** Dates in files without time are days in the time zone of the user */
const { timeZone } = new Intl.DateTimeFormat().resolvedOptions()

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
  <div class="relative isolate flex min-h-dvh flex-col overflow-clip">
    <!-- Posters: well-known ones at first, then from the library of the user -->
    <PosterWall
      :key="posters.length > 0 ? 'library' : 'popular'"
      class="absolute inset-x-0 top-0 -z-10"
      :class="
        titles
          ? 'h-96 sm:h-112'
          : 'h-dvh lg:left-1/2 lg:mask-b-from-80% lg:mask-l-from-65% lg:mask-l-to-100%'
      "
      :posters="posters.length > 0 ? posters : POPULAR_POSTERS"
      :progress="isLoading ? progress : 1"
    />

    <UContainer class="flex w-full max-w-7xl grow flex-col">
      <TheHeader />

      <!-- Library -->
      <TheSheet v-if="titles && profile && result" class="mt-40 sm:mt-52">
        <main class="grow space-y-10 py-8 sm:space-y-12 sm:py-10">
          <ProfileSummary :profile :titles @reset="reset" />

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

            <ExportFiles class="lg:sticky lg:top-6 lg:mt-13" :posters :result :target />
          </div>
        </main>
        <TheFooter />
      </TheSheet>

      <!-- First screen -->
      <TheSheet v-else class="mt-[34dvh] lg:mt-0" is-mobile-only>
        <main class="grow">
          <!-- The next section is slightly visible, so it is clear that the page scrolls -->
          <div
            class="flex flex-col justify-center gap-8 py-8 lg:min-h-[calc(100dvh-12rem)] lg:max-w-xl lg:py-0 xl:max-w-2xl"
          >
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

              <ProfileForm :is-loading @submit="load" />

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
                :title="t(`errors.${error}.title`)"
                :ui="{ root: 'rounded-3xl p-5' }"
                variant="soft"
              />
            </template>
          </div>

          <ExportGuide />
        </main>
        <TheFooter />
      </TheSheet>
    </UContainer>
  </div>
</template>

<i18n lang="yaml">
en:
  bulk:
    description: There is {count} day when you marked 10 or more movies and seasons. It looks like a transfer of an old list, not real watch dates. | There are {count} days when you marked 10 or more movies and seasons. It looks like a transfer of an old list, not real watch dates.
    label: Export bulk marks without a date
  description: Movies, series and ratings move to Trakt, Letterboxd and other services in a minute.
  errors:
    failed:
      check: Check whether Must is working
      description: Must or TMDB did not respond. Load the profile again, what was already found will load faster.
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
ru:
  bulk:
    description: Есть {count} день, когда было отмечено 10 и больше фильмов и сезонов. Похоже на перенос старого списка, а не на настоящие даты просмотра. | Есть {count} дня, когда было отмечено 10 и больше фильмов и сезонов. Похоже на перенос старого списка, а не на настоящие даты просмотра. | Есть {count} дней, когда было отмечено 10 и больше фильмов и сезонов. Похоже на перенос старого списка, а не на настоящие даты просмотра.
    label: Экспортировать массовые отметки без даты
  description: Фильмы, сериалы и оценки переедут в Trakt, Letterboxd и другие сервисы за минуту.
  errors:
    failed:
      check: Проверить, работает ли Must
      description: Must или TMDB не ответили. Загрузи профиль еще раз, уже найденное загрузится быстрее.
      title: Не удалось загрузить профиль
    notFound:
      description: Проверь ссылку или username. Ссылку можно скопировать в своем профиле в Must.
      title: Такого профиля нет
    private:
      description: Открой профиль в настройках Must и загрузи его еще раз.
      title: Профиль закрыт
  seo:
    description: Экспортируй фильмы, сериалы, оценки и отзывы из приложения Must (mustapp) в Trakt, Letterboxd, Simkl, Yamtrack, Ryot и формат IMDb. Бесплатно, нужна только ссылка на открытый профиль.
    title: Экспорт из Must в Trakt, Letterboxd и другие сервисы
  subtitle: со всеми датами
  title: Экспортируй свою историю из Must
</i18n>
