<script setup lang="ts">
import type { LibraryTitle, Profile } from "~/types/library"

const { profile, titles } = defineProps<{
  /** Loaded profile */
  profile: Profile
  /** Titles of the profile */
  titles: LibraryTitle[]
}>()

const emit = defineEmits<{
  /** Return to the form */
  reset: []
}>()

const { n, t } = useI18n()

const heading = useTemplateRef("heading")

const stats = computed(() => {
  const watched = titles.filter(({ status }) => status !== "want")
  const shows = watched.filter(({ type }) => type === "show")
  const episodes = shows.flatMap(({ seasons }) => seasons.flatMap((season) => season.episodes))

  return [
    { count: titles.length - watched.length, name: "want" },
    { count: watched.length - shows.length, name: "watched" },
    { count: shows.length, name: "shows" },
    { count: episodes.length, name: "episodes" },
  ]
})

// The form with the focus is gone by now, so screen readers would not notice the result
onMounted(() => heading.value?.focus())
</script>

<template>
  <div class="flex flex-wrap items-center justify-between gap-x-12 gap-y-8" data-testid="profile">
    <div class="flex items-center gap-4 max-sm:w-full sm:gap-5">
      <UAvatar :alt="profile.name" class="size-16 text-2xl sm:size-20" :src="profile.avatarUrl" />
      <div class="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
        <h1 ref="heading" class="text-highlighted outline-none" tabindex="-1">
          {{ profile.name }}
        </h1>
        <p class="text-dimmed">@{{ profile.username }}</p>
      </div>
      <UButton
        :aria-label="t('reset')"
        class="size-11 justify-center max-sm:ml-auto"
        color="neutral"
        data-testid="reset"
        icon="i-lucide-x"
        :title="t('reset')"
        variant="soft"
        @click="emit('reset')"
      />
    </div>

    <!-- Same row of numbers as in the Must app, with the same names -->
    <dl class="flex gap-x-2 text-center max-sm:w-full max-sm:justify-between sm:gap-x-12">
      <div v-for="{ count, name } in stats" :key="name" class="flex flex-col-reverse">
        <dt class="text-xs font-semibold text-muted sm:text-base">{{ t(name) }}</dt>
        <dd
          class="text-2xl font-bold tracking-tight text-highlighted tabular-nums sm:text-4xl"
          data-testid="stat"
        >
          {{ n(count) }}
        </dd>
      </div>
    </dl>
  </div>
</template>

<i18n lang="yaml">
en:
  episodes: Episodes
  reset: Another profile
  shows: Series
  want: Want
  watched: Watched
ru:
  episodes: Эпизоды
  reset: Другой профиль
  shows: Сериалы
  want: Посмотрю
  watched: Просмотрены
</i18n>
