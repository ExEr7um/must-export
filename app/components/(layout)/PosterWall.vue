<script setup lang="ts">
import { range } from "es-toolkit"

const { posters, progress = 1 } = defineProps<{
  /** Paths of posters in TMDB */
  posters: string[]
  /** Share of posters in color, from 0 to 1. The rest are dimmed */
  progress?: number
}>()

const COLUMNS = 13
const POSTERS_PER_COLUMN = 6

const columns = computed(() =>
  range(COLUMNS).map((column) =>
    range(POSTERS_PER_COLUMN).map((row) => {
      // Short lists are repeated
      const index = (column * POSTERS_PER_COLUMN + row) % posters.length

      return { isLit: index < progress * posters.length, path: posters[index] }
    }),
  ),
)
</script>

<template>
  <!-- Posters stand at the angle of the slash in the logo of Must -->
  <div aria-hidden="true" class="pointer-events-none overflow-hidden select-none">
    <div
      class="flex h-full -skew-y-[30deg] justify-center gap-3 [--step:7.75rem] sm:gap-4 sm:[--step:11rem] xl:[--step:13rem]"
    >
      <!-- The slope lifts columns on the right, so they start lower: 0.577 is the tangent of 30° -->
      <div
        v-for="(column, columnIndex) in columns"
        :key="columnIndex"
        class="mt-[calc(var(--column)*var(--step)*0.577-8rem)] shrink-0"
        :style="{ '--column': columnIndex - (COLUMNS - 1) / 2 }"
      >
        <!-- The column is doubled, so the animation has no visible start -->
        <div
          class="animate-drift motion-reduce:animate-none"
          :class="{ '[animation-direction:reverse]': columnIndex % 2 }"
          :style="{ '--drift-duration': `${80 + columnIndex * 14}s` }"
        >
          <template v-for="copy in 2" :key="copy">
            <img
              v-for="({ isLit, path }, index) in column"
              :key="index"
              alt=""
              class="mb-3 aspect-2/3 w-28 rounded-lg bg-elevated object-cover transition-[filter,opacity] duration-1000 sm:mb-4 sm:w-40 xl:w-48"
              :class="{ 'opacity-25 grayscale': !isLit }"
              decoding="async"
              loading="lazy"
              :src="`https://image.tmdb.org/t/p/w342${path}`"
            />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
