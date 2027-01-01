export default defineAppConfig({
  ui: {
    alert: {
      // Colored text is hard to read on a background of the same color
      slots: {
        description: "text-default opacity-100",
        root: "rounded-3xl p-5",
        title: "text-highlighted",
      },
    },
    button: {
      compoundVariants: [
        { class: "bg-elevated hover:bg-accented", color: "neutral", variant: "soft" },
        { class: "text-white", color: "primary", variant: "solid" },
        // Buttons in alerts. The default text is too light for a background of the same color
        {
          class: "bg-error/15 text-red-700 hover:bg-error/25 dark:text-red-300",
          color: "error",
          variant: "soft",
        },
        {
          class: "bg-warning/25 text-yellow-800 hover:bg-warning/35 dark:text-yellow-200",
          color: "warning",
          variant: "soft",
        },
      ],
      slots: { base: "rounded-full font-semibold" },
    },
    colors: { neutral: "neutral", primary: "must" },
  },
})
