const siteConfig = {
  name: "Stepper",
  description:
    "A composable React navigation primitive for onboarding, checkout, and multi-step forms. Your application owns the workflow and interface.",
  url: "https://francozeta-stepper.vercel.app",
  repository: "https://github.com/francozeta/stepper",
  registryItem: "/stepper.json",
};

function absoluteUrl(pathname: string) {
  if (pathname.startsWith("http://") || pathname.startsWith("https://")) {
    return pathname;
  }

  return `${siteConfig.url}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export { absoluteUrl, siteConfig };
