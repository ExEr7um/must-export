<script setup lang="ts">
import { POPULAR_POSTERS } from "~/constants/posters"

const { posters = [] } = defineProps<{
  /** Whether posters take the whole first screen. The sheet is only on phones then */
  isFullScreen?: boolean
  /** Paths of posters in TMDB. Without them well-known ones are shown */
  posters?: string[]
  /** Share of posters in color, from 0 to 1 */
  progress?: number
}>()
</script>

<template>
  <div class="relative isolate flex min-h-dvh flex-col overflow-clip">
    <PosterWall
      :key="posters.length > 0 ? 'library' : 'popular'"
      class="absolute inset-x-0 top-0 -z-10"
      :class="
        isFullScreen
          ? 'h-dvh lg:left-1/2 lg:h-[calc(100dvh-12rem)] lg:mask-b-from-75% lg:mask-l-from-65% lg:mask-l-to-100%'
          : 'h-96 sm:h-112'
      "
      :posters="posters.length > 0 ? posters : POPULAR_POSTERS"
      :progress
    />

    <UContainer class="flex w-full max-w-7xl grow flex-col">
      <TheHeader />

      <!-- A sheet over posters, like on the page of a movie in the Must app -->
      <div
        class="-mx-4 flex grow flex-col rounded-t-[2rem] bg-muted px-5 sm:-mx-6 sm:px-8 lg:-mx-8"
        :class="isFullScreen ? 'mt-[34dvh] lg:mt-0 lg:bg-transparent' : 'mt-40 sm:mt-52 lg:px-12'"
      >
        <div
          aria-hidden="true"
          class="mx-auto mt-3 h-1 w-14 shrink-0 rounded-full bg-accented"
          :class="{ 'lg:invisible': isFullScreen }"
        />
        <slot />
        <TheFooter />
      </div>
    </UContainer>
  </div>
</template>
