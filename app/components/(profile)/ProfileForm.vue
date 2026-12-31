<script setup lang="ts">
import type { FormError } from "@nuxt/ui"

import parseUsername from "~/utils/parseUsername"

defineProps<{
  /** Whether a profile is loading */
  isLoading: boolean
}>()

const emit = defineEmits<{
  /** Username from the field */
  submit: [username: string]
}>()

const { t } = useI18n()

const state = reactive({ link: "" })

/**
 * Checks that the field has a username.
 *
 * @returns Errors of the form
 */
function validate(): FormError[] {
  return parseUsername(state.link) ? [] : [{ message: t("invalid"), name: "link" }]
}
</script>

<template>
  <UForm :state :validate :validate-on="[]" @submit="emit('submit', parseUsername(state.link)!)">
    <UFormField name="link" :ui="{ error: 'mt-3 text-base' }">
      <div
        class="flex flex-col gap-3 transition sm:flex-row sm:gap-2 sm:rounded-full sm:bg-elevated sm:p-2 sm:focus-within:ring-2 sm:focus-within:ring-primary"
      >
        <UInput
          v-model="state.link"
          :aria-label="t('label')"
          autocapitalize="off"
          autocomplete="off"
          class="grow"
          data-testid="link"
          :disabled="isLoading"
          :placeholder="t('label')"
          :spellcheck="false"
          :ui="{
            base: 'h-14 rounded-full px-6 text-lg max-sm:bg-elevated max-sm:focus:bg-accented',
          }"
          variant="none"
        />
        <UButton
          class="h-14 justify-center px-8 text-lg"
          data-testid="load"
          :label="t('load')"
          :loading="isLoading"
          type="submit"
        />
      </div>
    </UFormField>
  </UForm>
</template>

<i18n lang="yaml">
en:
  invalid: Paste mustapp.com/{'@'}username, {'@'}username or just username
  label: Must link or username
  load: Export
ru:
  invalid: Подойдет mustapp.com/{'@'}username, {'@'}username или просто username
  label: Ссылка или username в Must
  load: Экспортировать
</i18n>
