const canonicalOrigin = process.env.NEXT_PUBLIC_STEPPER_STATIC_EXPORT === "1"
  ? "https://stepper.francozeta.com"
  : "https://francozeta-stepper.vercel.app";

const siteConfig = {
  name: "Stepper",
  description:
    "A composable React navigation primitive for onboarding, checkout, and multi-step forms. Your application owns the workflow and interface.",
  url: canonicalOrigin,
  registryOrigin: process.env.NEXT_PUBLIC_STEPPER_PREVIEW === "1"
    ? "https://stepper-preview.francozeta.workers.dev"
    : canonicalOrigin,
  repository: "https://github.com/francozeta/stepper",
  registryItem: "/stepper.json",
};

function absoluteUrl(pathname: string) {
  if (pathname.startsWith("http://") || pathname.startsWith("https://")) {
    return pathname;
  }

  return `${siteConfig.url}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

function registryUrl(pathname: string) {
  return `${siteConfig.registryOrigin}${pathname}`;
}

export { absoluteUrl, registryUrl, siteConfig };
