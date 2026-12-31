<script setup lang="ts">
import type { Profile } from "~/types/library"

const { profile, progress } = defineProps<{
  /** Loaded profile */
  profile: Profile
  /** Finished share of loading, from 0 to 1 */
  progress: number
}>()

const { n, t } = useI18n()

const percent = computed(() => Math.floor(progress * 100))
const count = computed(() => {
  const { shows, want, watched } = profile.lists

  return new Set([...shows, ...want, ...watched]).size
})
</script>

<template>
  <div class="space-y-6" data-testid="progress">
    <UUser
      :avatar="{ alt: profile.name, src: profile.avatarUrl }"
      :description="t('loading', { count: n(count) }, count)"
      :name="profile.name"
      size="3xl"
      :ui="{ description: 'text-base', name: 'text-xl font-bold tracking-tight' }"
    />
    <p
      class="text-8xl leading-none font-bold tracking-tighter text-highlighted tabular-nums sm:text-[10rem]"
    >
      {{ percent }}%
    </p>
    <UProgress :aria-label="t('label')" :model-value="percent" size="lg" />
  </div>
</template>

<i18n lang="yaml">
en:
  label: Loading
  loading: Collecting {count} title with all dates | Collecting {count} titles with all dates
ru:
  label: Загрузка
  loading: Собираем {count} тайтл со всеми датами | Собираем {count} тайтла со всеми датами | Собираем {count} тайтлов со всеми датами
</i18n>
