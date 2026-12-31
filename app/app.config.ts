export default defineAppConfig({
  ui: {
    button: {
      compoundVariants: [
        { class: "bg-elevated hover:bg-accented", color: "neutral", variant: "soft" },
        { class: "text-white", color: "primary", variant: "solid" },
      ],
      slots: { base: "rounded-full font-semibold" },
    },
    colors: { neutral: "neutral", primary: "must" },
  },
})
