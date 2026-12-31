/** Russian plural rules */
const russianPluralRules = new Intl.PluralRules("ru")

export default defineI18nConfig(() => ({
  pluralRules: {
    // Order of forms in translations: "1 фильм | 2 фильма | 5 фильмов"
    ru: (count) => ["one", "few", "many"].indexOf(russianPluralRules.select(count)),
  },
}))
