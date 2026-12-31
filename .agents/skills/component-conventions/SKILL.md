---
name: component-conventions
description: Rules for components of Must Export — folders, styles with Nuxt UI, translations, `Lazy`, Storybook stories. Use when you create or edit `.vue`, `app/app.config.ts` or `*.stories.ts`.
---

# Components of Must Export

## Folders

- Components on one topic live in a folder in parentheses: `(export)/ExportFiles.vue`. Nuxt does not add it to the name of the component. The name in parentheses is one word.
- Stories live in the same folders in `app/stories`.

## Styles

- Take `tv` only from `#ui/utils/tv`. A separate `tailwind-variants` breaks the server build.
- Set the common look of a Nuxt UI component in `app/app.config.ts`, only as a delta to the default theme (`.nuxt/ui/<component>.ts`).
- Do not pass props equal to the default value.
- Put `data-testid` on significant elements: tests search by it, and `removeTestId` cuts it from production.

## Design

The interface speaks the language of the Must app, so people see at once what it is about:

- **Color comes from posters.** The interface itself is graphite (white in the light theme) with one accent, `primary` — the blue of Must. Icons of services keep their own colors. No gradients except in the logo.
- **Content lies on a sheet** (`TheSheet`) over a wall of posters. Surfaces: `bg-default` → `bg-muted` (sheet) → `bg-elevated` (cards) → `bg-accented` (buttons on cards).
- **Posters on the wall stand at the angle of the slash in the logo of Must**, 30°.
- Buttons are pills, the main one is `h-14`. Cards are `rounded-3xl`, posters are `rounded-lg`.
- Headings have two lines of one size: `text-highlighted` and `text-dimmed`. Numbers stand over their labels.

## Texts

- Translations live in the `<i18n>` block of the component, English and Russian. Address the user in Russian as "ты".
- Name things the way Must does: «Посмотрю» (Want), «Просмотрены» (Watched), «Сериалы» (Series), «эпизод», «отзыв». "Watchlist" is only for the list of the other service.
- `@`, `{`, `}` and `|` have a meaning in messages. Escape them: `{'@'}`.

## Utilities in templates

Import a utility that the template itself calls: `import downloadFile from "~/utils/downloadFile"`. An auto-import in a template compiles with an unreachable branch and spoils coverage.

## Lazy loading

`Lazy` is only for rare things and what opens by an action: popovers, modals, heavy libraries. Main content goes without `Lazy`, even in `v-if`.

## Stories

`#components` does not work in stories: import a component by its path.
