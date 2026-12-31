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
  simkl: "https://simkl.com/apps/import/",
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
    backup: Download ZIP for PRO and VIP
    library: Download
    ratings: Download ratings
    table: Download CSV
    watched: Download Watched
    watchlist: Download Want
  open: Open the import page
  shows: "Letterboxd does not accept series, left out: {count}."
  steps:
    csv: Every movie, series, season and episode is a separate row.
    imdb: IMDb itself does not accept files. Upload them to a service that reads IMDb exports.
    json: Must has no such export, so keep the file as a backup.
    letterboxd: Upload the Watched file on the import page, and the Want file on the page of your watchlist.
    ryot: Upload the file in your Ryot 11 or newer, in Settings → Import data → Media history (JSON). Upload it only once, every import adds the history again.
    simkl: You need one of the files. Simkl accepts CSV from everyone, but it has one date for a whole series and marks every episode before the last one. ZIP keeps the date of every episode, but Simkl accepts it only from PRO and VIP. Neither has reviews and ratings of seasons.
    trakt: Upload the file in the data settings of Trakt. If your history there is not empty, some views may be added twice. Trakt does not import reviews.
    yamtrack: Upload the file in your Yamtrack, on the import page in the settings. It loads posters from TMDB, so a big history takes a few minutes.
  subtitles:
    csv: a table with everything
    imdb: in IMDb format
    json: a full copy
    letterboxd: for Letterboxd
    ryot: for Ryot
    simkl: for Simkl
    trakt: for Trakt
    yamtrack: for Yamtrack
  title: The file is ready | The files are ready
  unmatched: "Not found in TMDB and left out: {titles}."
  unrated: "The format has no place for watched titles without a rating, left out: {count}."
ru:
  files:
    backup: Скачать ZIP для PRO и VIP
    library: Скачать
    ratings: Скачать оценки
    table: Скачать CSV
    watched: Скачать «Просмотрены»
    watchlist: Скачать «Посмотрю»
  open: Открыть страницу импорта
  shows: "Letterboxd не принимает сериалы, не попало в файлы: {count}."
  steps:
    csv: Каждый фильм, сериал, сезон и эпизод — отдельная строка.
    imdb: Сам IMDb файлы не принимает. Загрузи их в сервис, который читает экспорт IMDb.
    json: В Must такого экспорта нет, так что сохрани файл как резервную копию.
    letterboxd: Файл «Просмотрены» загрузи на странице импорта, а файл «Посмотрю» — на странице своего списка Watchlist.
    ryot: Загрузи файл в своем Ryot версии 11 или новее, в Settings → Import data → Media history (JSON). Загружай один раз, каждый импорт добавляет историю заново.
    simkl: Нужен один из файлов. CSV Simkl принимает у всех, но там одна дата на весь сериал, а все эпизоды до последнего отметятся просмотренными. ZIP хранит дату каждого эпизода, но его Simkl принимает только с подпиской PRO или VIP. Отзывов и оценок сезонов нет ни там, ни там.
    trakt: Загрузи файл в настройках данных Trakt. Если история там не пустая, часть просмотров может задвоиться. Отзывы Trakt не импортирует.
    yamtrack: Загрузи файл в своем Yamtrack, на странице импорта в настройках. Постеры он берет из TMDB, поэтому большая история импортируется несколько минут.
  subtitles:
    csv: таблица со всем
    imdb: в формате IMDb
    json: полная копия
    letterboxd: для Letterboxd
    ryot: для Ryot
    simkl: для Simkl
    trakt: для Trakt
    yamtrack: для Yamtrack
  title: Файл готов | Файлы готовы | Файлы готовы
  unmatched: "Не нашлись в TMDB и не попали в файлы: {titles}."
  unrated: "В этом формате нет места для просмотренного без оценки, не попало в файлы: {count}."
</i18n>
