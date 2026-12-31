<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <footer class="relative z-10 flex flex-wrap gap-x-6 gap-y-1 py-6 text-xs text-muted">
    <p>{{ t("must") }}</p>
    <!-- The terms of TMDB require this exact text -->
    <p lang="en">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
    <NuxtLink
      class="underline underline-offset-2 hover:text-highlighted"
      :to="localePath('must-down')"
    >
      {{ t("down") }}
    </NuxtLink>
    <a
      class="hover:text-highlighted lg:ml-auto"
      href="https://exer7um.com/"
      lang="en"
      target="_blank"
    >
      Made with ❤️ by
      <span class="font-semibold text-toned">exer7um</span>
    </a>
  </footer>
</template>

<i18n lang="yaml">
en:
  down: Must is not working?
  must: An independent project, not affiliated with Must.
ru:
  down: Must не работает?
  must: Независимый проект, не связан с Must.
</i18n>
