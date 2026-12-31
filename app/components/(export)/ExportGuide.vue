<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const steps = ["profile", "target", "files"] as const
const questions = ["dates", "trakt", "letterboxd", "account", "privacy", "down"] as const
</script>

<template>
  <div class="space-y-16 py-12 lg:space-y-24 lg:pt-10 lg:pb-20">
    <!-- Steps -->
    <section class="space-y-8">
      <h2 class="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
        <span class="block text-highlighted">{{ t("steps.title") }}</span>
        <span class="block text-dimmed">{{ t("steps.subtitle") }}</span>
      </h2>
      <ol class="grid gap-3 md:grid-cols-3">
        <li
          v-for="(step, index) in steps"
          :key="step"
          class="space-y-2 rounded-3xl bg-elevated p-6"
        >
          <span aria-hidden="true" class="block text-5xl font-bold tracking-tighter text-primary">
            {{ index + 1 }}
          </span>
          <h3 class="pt-4 text-xl font-bold tracking-tight text-highlighted">
            {{ t(`steps.${step}.title`) }}
          </h3>
          <p class="font-medium text-pretty text-muted">{{ t(`steps.${step}.description`) }}</p>
        </li>
      </ol>
    </section>

    <!-- Questions -->
    <section class="space-y-8">
      <h2 class="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
        <span class="block text-highlighted">{{ t("questions.title") }}</span>
        <span class="block text-dimmed">{{ t("questions.subtitle") }}</span>
      </h2>
      <div class="grid gap-x-12 gap-y-10 md:grid-cols-2">
        <div v-for="question in questions" :key="question" class="space-y-2">
          <h3 class="text-xl font-bold tracking-tight text-balance text-highlighted">
            {{ t(`questions.${question}.title`) }}
          </h3>
          <p class="font-medium text-pretty text-muted">
            {{ t(`questions.${question}.description`) }}
          </p>
          <ULink
            v-if="question === 'down'"
            class="inline-block font-semibold text-primary"
            :to="localePath('must-down')"
          >
            {{ t("questions.down.link") }}
          </ULink>
        </div>
      </div>
    </section>
  </div>
</template>

<i18n lang="yaml">
en:
  questions:
    account:
      description: You do not need to sign in. If the profile is public, its username is enough, even when Must does not let you into the account.
      title: What if I lost access to my Must account?
    dates:
      description: Yes. Trakt, Yamtrack and Ryot get the date of every movie and episode, Letterboxd gets the dates of movies. Simkl accepts the dates of episodes only from PRO and VIP.
      title: Are watch dates kept?
    down:
      description: Wait until its server responds again. The history is stored only there, so nothing can be exported during an outage.
      link: Check whether Must is working
      title: What if Must is not working?
    letterboxd:
      description: Choose Letterboxd, download the Watched and Want files and upload them on the import page of Letterboxd. They have movies with dates, ratings and reviews. Letterboxd does not accept series.
      title: How to move from Must to Letterboxd?
    privacy:
      description: No password is needed. The browser loads the profile straight from Must and creates the files itself. The site gets only the numbers of titles, to find them in TMDB.
      title: Is it safe?
    subtitle: about export from Must
    title: Questions
    trakt:
      description: Choose Trakt, download the file and upload it in the data settings of Trakt. It has movies, every episode with its own date, ratings and the Want list.
      title: How to move from Must to Trakt?
  steps:
    files:
      description: Upload them to the new service. Each one has a short instruction.
      title: Download the files
    profile:
      description: A link or a username is enough, without a password. The profile must be public.
      title: Enter your Must profile
    subtitle: free and without signing in
    target:
      description: Trakt, Letterboxd, Simkl, Yamtrack, Ryot, the format of IMDb or a full copy in JSON and CSV.
      title: Choose a service
    title: Three steps
ru:
  questions:
    account:
      description: Входить не нужно. Если профиль открыт, хватит username, даже если Must не пускает тебя в аккаунт.
      title: Что делать, если нет доступа к аккаунту Must?
    dates:
      description: Да. В Trakt, Yamtrack и Ryot попадет дата каждого фильма и эпизода, в Letterboxd — даты фильмов. Simkl принимает даты эпизодов только с подпиской PRO или VIP.
      title: Сохранятся ли даты просмотра?
    down:
      description: Подожди, пока его сервер снова ответит. История хранится только там, поэтому во время сбоя экспортировать ее не получится.
      link: Проверить, работает ли Must
      title: Что делать, если Must не работает?
    letterboxd:
      description: Выбери Letterboxd, скачай файлы «Просмотрены» и «Посмотрю» и загрузи их на странице импорта Letterboxd. Там будут фильмы с датами, оценками и отзывами. Сериалы Letterboxd не принимает.
      title: Как перенести фильмы из Must в Letterboxd?
    privacy:
      description: Пароль не нужен. Браузер сам загружает профиль из Must и создает файлы. Сайт получает только номера фильмов и сериалов, чтобы найти их в TMDB.
      title: Это безопасно?
    subtitle: об экспорте из Must
    title: Вопросы
    trakt:
      description: Выбери Trakt, скачай файл и загрузи его в настройках данных Trakt. Там будут фильмы, каждый эпизод со своей датой, оценки и список «Посмотрю».
      title: Как перенести историю из Must в Trakt?
  steps:
    files:
      description: Загрузи их в новый сервис. Для каждого есть короткая инструкция.
      title: Скачай файлы
    profile:
      description: Хватит ссылки или username, пароль не нужен. Профиль должен быть открыт.
      title: Укажи профиль в Must
    subtitle: бесплатно и без входа в аккаунт
    target:
      description: Trakt, Letterboxd, Simkl, Yamtrack, Ryot, формат IMDb или полная копия в JSON и CSV.
      title: Выбери сервис
    title: Три шага
</i18n>
