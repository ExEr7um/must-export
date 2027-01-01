<script setup lang="ts">
import type { ExportTarget } from "~/types/export"

const target = defineModel<ExportTarget>({ required: true })

const { t } = useI18n()

/** Services with the colors of their icons */
const cards: { color: string; icon: string; value: ExportTarget }[] = [
  { color: "text-[#ed1c24]", icon: "i-simple-icons-trakt", value: "trakt" },
  { color: "text-[#00c030]", icon: "i-simple-icons-letterboxd", value: "letterboxd" },
  { color: "text-highlighted", icon: "i-simple-icons-simkl", value: "simkl" },
  { color: "text-highlighted", icon: "i-service-yamtrack", value: "yamtrack" },
  { color: "text-highlighted", icon: "i-service-ryot", value: "ryot" },
  { color: "text-[#e0ac00]", icon: "i-simple-icons-imdb", value: "imdb" },
  { color: "text-primary", icon: "i-lucide-braces", value: "json" },
  { color: "text-primary", icon: "i-lucide-table-2", value: "csv" },
]
</script>

<template>
  <fieldset data-testid="targets">
    <legend class="mb-5 text-2xl font-bold tracking-tight text-highlighted">
      {{ t("legend") }}
    </legend>

    <div class="grid gap-3 sm:grid-cols-6">
      <!-- The first two services are the main ones, so their cards are bigger -->
      <label
        v-for="({ color, icon, value }, index) in cards"
        :key="value"
        class="group relative flex cursor-pointer gap-4 rounded-3xl bg-elevated p-5 ring-primary transition hover:bg-accented has-checked:ring-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary sm:flex-col sm:justify-between"
        :class="index < 2 ? 'sm:col-span-3 sm:min-h-52 sm:p-6' : 'sm:col-span-2 sm:min-h-44'"
        :for="`target-${value}`"
      >
        <input
          :id="`target-${value}`"
          v-model="target"
          class="sr-only"
          name="target"
          type="radio"
          :value
        />
        <UIcon
          class="shrink-0"
          :class="[color, index < 2 ? 'size-10 sm:size-14' : 'size-10']"
          :name="icon"
        />
        <span class="space-y-1 max-sm:pr-8">
          <span
            class="block text-xl font-bold tracking-tight text-highlighted"
            :class="{ 'sm:text-3xl': index < 2 }"
          >
            {{ t(`${value}.label`) }}
          </span>
          <span class="block text-sm font-medium text-pretty text-muted sm:min-h-10">
            {{ t(`${value}.description`) }}
          </span>
        </span>
        <span
          class="absolute top-5 right-5 flex size-7 scale-50 items-center justify-center rounded-full bg-primary text-white opacity-0 transition group-has-checked:scale-100 group-has-checked:opacity-100"
        >
          <UIcon class="size-4.5" name="i-lucide-check" />
        </span>
      </label>
    </div>
  </fieldset>
</template>

<i18n lang="yaml">
en:
  csv:
    description: The same copy as a table
    label: CSV
  imdb:
    description: Ratings and the Want list in the format of IMDb
    label: IMDb
  json:
    description: A full copy of everything Must stores
    label: JSON
  legend: Where to export?
  letterboxd:
    description: Movies with dates, ratings and reviews, and the Want list
    label: Letterboxd
  ryot:
    description: Everything, with dates and reviews, for your own server
    label: Ryot
  simkl:
    description: Movies, series and ratings, dates of episodes with PRO
    label: Simkl
  trakt:
    description: Movies, every episode with its own date, ratings and the Want list
    label: Trakt
  yamtrack:
    description: Everything, with dates and reviews, for your own server
    label: Yamtrack
ru:
  csv:
    description: Та же копия в виде таблицы
    label: CSV
  imdb:
    description: Оценки и список «Посмотрю» в формате IMDb
    label: IMDb
  json:
    description: Полная копия всего, что хранит Must
    label: JSON
  legend: Куда экспортировать?
  letterboxd:
    description: Фильмы с датами, оценками и отзывами, список «Посмотрю»
    label: Letterboxd
  ryot:
    description: Всё с датами и отзывами, для своего сервера
    label: Ryot
  simkl:
    description: Фильмы, сериалы и оценки, даты эпизодов — с PRO
    label: Simkl
  trakt:
    description: Фильмы, каждый эпизод со своей датой, оценки и список «Посмотрю»
    label: Trakt
  yamtrack:
    description: Всё с датами и отзывами, для своего сервера
    label: Yamtrack
</i18n>
