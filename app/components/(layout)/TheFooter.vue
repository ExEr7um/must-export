<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <footer class="relative z-10 flex flex-wrap gap-x-6 gap-y-1 py-6 text-xs text-muted">
    <p>{{ t("must") }}</p>
    <!-- The terms of TMDB require this exact text -->
    <p lang="en">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </footer>
</template>

<i18n lang="yaml">
en:
  must: An independent project, not affiliated with Must.
ru:
  must: Независимый проект, не связан с Must.
</i18n>
