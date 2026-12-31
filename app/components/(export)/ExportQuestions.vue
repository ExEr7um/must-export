<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const questions = ["dates", "account", "down"] as const
</script>

<template>
  <div class="grid gap-x-10 gap-y-6 md:grid-cols-3">
    <section v-for="question in questions" :key="question" class="space-y-1">
      <h2 class="font-bold text-highlighted">{{ t(`${question}.title`) }}</h2>
      <p class="text-sm font-medium text-pretty text-muted">
        {{ t(`${question}.description`) }}
        <ULink
          v-if="question === 'down'"
          class="font-semibold whitespace-nowrap text-primary"
          :to="localePath('must-down')"
        >
          {{ t("down.link") }}
        </ULink>
      </p>
    </section>
  </div>
</template>

<i18n lang="yaml">
en:
  account:
    description: You do not have to. A username is enough if the profile is public.
    title: Cannot sign in to Must?
  dates:
    description: Yes, of every movie and episode. But Letterboxd and IMDb do not accept episodes, and Simkl needs PRO or VIP for their dates.
    title: Are watch dates kept?
  down:
    description: Then export has to wait, the history is stored only there.
    link: Check Must
    title: Is Must down?
ru:
  account:
    description: И не нужно. Хватит username, если профиль открыт.
    title: Не получается войти в Must?
  dates:
    description: Да, у каждого фильма и эпизода. Но Letterboxd и IMDb не принимают эпизоды, а Simkl просит за их даты PRO или VIP.
    title: Сохранятся ли даты просмотра?
  down:
    description: Тогда с экспортом придется подождать, история хранится только там.
    link: Проверить Must
    title: Must не работает?
</i18n>
