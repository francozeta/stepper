// Preview is the safe default; production requires an explicitly selected mode
// and separate owner approval to attach the custom domain.
const config = ({ mode }: { mode?: string }) => ({
  worker: {
    name: mode === "production" ? "stepper" : "stepper-preview",
    compatibilityDate: "2026-12-21",
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});

export default config;
