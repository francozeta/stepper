const siteConfig = {
  name: "Stepper",
  description:
    "An open-source React stepper primitive for composable multi-step forms and navigation, distributed through the shadcn registry.",
  url: process.env.NEXT_PUBLIC_STEPPER_SITE_URL || "https://francozeta-stepper.vercel.app",
  repository: "https://github.com/francozeta/stepper",
  registryItem: "/stepper.json",
  registryDemoItem: "/stepper-demo.json",
};

function absoluteUrl(pathname: string) {
  if (pathname.startsWith("http://") || pathname.startsWith("https://")) {
    return pathname;
  }

  return `${siteConfig.url}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

export { absoluteUrl, siteConfig };
