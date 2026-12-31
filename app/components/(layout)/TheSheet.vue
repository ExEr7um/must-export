<script setup lang="ts">
defineProps<{
  /** Whether the sheet is only on phones and dissolves into the page on wide screens */
  isMobileOnly?: boolean
}>()
</script>

<template>
  <!-- A sheet over posters, like on the page of a movie in the Must app -->
  <div
    class="-mx-4 flex grow flex-col rounded-t-[2rem] bg-muted px-5 sm:-mx-6 sm:px-8 lg:-mx-8"
    :class="isMobileOnly ? 'lg:bg-transparent' : 'lg:px-12'"
  >
    <div
      aria-hidden="true"
      class="mx-auto mt-3 h-1 w-14 shrink-0 rounded-full bg-accented"
      :class="{ 'lg:invisible': isMobileOnly }"
    />
    <slot />
  </div>
</template>
