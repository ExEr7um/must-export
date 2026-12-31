<script setup lang="ts">
import type { ExportResult, ExportTarget } from "~/types/export"

import downloadFile from "~/utils/downloadFile"

const { result, target } = defineProps<{
  /** Paths of posters in TMDB */
  posters: string[]
  /** Files and titles missing from them */
  result: ExportResult
  /** Service the files are for */
  target: ExportTarget
}>()

const { t } = useI18n()

/** Pages where the services accept files */
const importUrls: Partial<Record<ExportTarget, string>> = {
  letterboxd: "https://letterboxd.com/import/",
  trakt: "https://app.trakt.tv/settings/data",
}

const unmatched = computed(() => result.skipped.filter(({ reason }) => reason === "unmatched"))
const unsupportedCount = computed(() => result.skipped.length - unmatched.value.length)
</script>

<template>
  <section class="overflow-hidden rounded-3xl bg-elevated" data-testid="files">
    <!-- Posters of the user lean out of the card -->
    <div aria-hidden="true" class="relative flex h-44 justify-center overflow-hidden">
      <img
        v-for="(path, index) in posters.slice(0, 5)"
        :key="path"
        alt=""
        class="absolute top-8 aspect-2/3 w-28 rounded-lg object-cover shadow-xl"
        :src="`https://image.tmdb.org/t/p/w342${path}`"
        :style="{
          transform: `translateX(${(index - 2) * 62}%) translateY(${Math.abs(index - 2) * 12}px) rotate(${(index - 2) * 7}deg)`,
          zIndex: 5 - Math.abs(index - 2),
        }"
      />
    </div>

    <div class="relative z-10 space-y-6 bg-elevated p-6">
      <h2 class="text-2xl leading-tight font-bold tracking-tight">
        <span class="block text-highlighted">{{ t("title", result.files.length) }}</span>
        <span class="block text-dimmed">{{ t(`subtitles.${target}`) }}</span>
      </h2>

      <!-- Files -->
      <div class="space-y-2">
        <UButton
          v-for="file in result.files"
          :key="file.name"
          block
          class="h-14 text-lg"
          data-testid="download"
          icon="i-lucide-arrow-down-to-line"
          :label="t(`files.${file.kind}`)"
          @click="downloadFile(file)"
        />
        <UButton
          v-if="importUrls[target]"
          block
          class="h-14 bg-accented text-lg hover:bg-accented/70"
          color="neutral"
          :label="t('open')"
          target="_blank"
          :to="importUrls[target]"
          trailing-icon="i-lucide-arrow-up-right"
          :ui="{ trailingIcon: 'ms-0' }"
          variant="soft"
        />
      </div>

      <div class="space-y-3 text-sm font-medium text-pretty text-muted">
        <p>{{ t(`steps.${target}`) }}</p>

        <!-- What is missing from the files -->
        <p v-if="unsupportedCount > 0" data-testid="unsupported">
          {{ t(target === "letterboxd" ? "shows" : "unrated", { count: unsupportedCount }) }}
        </p>
        <p v-if="unmatched.length > 0" data-testid="unmatched">
          {{ t("unmatched", { titles: unmatched.map(({ title }) => title).join(", ") }) }}
        </p>
      </div>
    </div>
  </section>
</template>

<i18n lang="yaml">
en:
  files:
    library: Download
    ratings: Download ratings
    watched: Download watched
    watchlist: Download the watchlist
  open: Open the import page
  shows: "Letterboxd does not accept shows, left out: {count}."
  steps:
    csv: Every movie, show, season and episode is a separate row.
    imdb: IMDb itself does not accept files. Upload them to a service that reads IMDb exports.
    json: Must has no such export, so keep the file as a backup.
    letterboxd: Upload the file with watched movies on the import page, and the one with the watchlist on the page of your watchlist.
    trakt: Upload the file in the data settings of Trakt. If your history there is not empty, some views may be added twice. Trakt does not import reviews.
  subtitles:
    csv: a table with everything
    imdb: in IMDb format
    json: a full copy
    letterboxd: for Letterboxd
    trakt: for Trakt
  title: The file is ready | The files are ready
  unmatched: "Not found in TMDB and left out: {titles}."
  unrated: "The format has no place for watched titles without a rating, left out: {count}."
ru:
  files:
    library: Скачать
    ratings: Скачать оценки
    watched: Скачать просмотренное
    watchlist: Скачать планы
  open: Открыть страницу импорта
  shows: "Letterboxd не принимает сериалы, не попало в файлы: {count}."
  steps:
    csv: Каждый фильм, сериал, сезон и серия — отдельная строка.
    imdb: Сам IMDb файлы не принимает. Загрузи их в сервис, который читает экспорт IMDb.
    json: В Must такого экспорта нет, так что сохрани файл как резервную копию.
    letterboxd: Файл с просмотренным загрузи на странице импорта, а файл с планами — на странице своего списка Watchlist.
    trakt: Загрузи файл в настройках данных Trakt. Если история там не пустая, часть просмотров может задвоиться. Рецензии Trakt не импортирует.
  subtitles:
    csv: таблица со всем
    imdb: в формате IMDb
    json: полная копия
    letterboxd: для Letterboxd
    trakt: для Trakt
  title: Файл готов | Файлы готовы | Файлы готовы
  unmatched: "Не нашлись в TMDB и не попали в файлы: {titles}."
  unrated: "В этом формате нет места для просмотренного без оценки, не попало в файлы: {count}."
</i18n>
