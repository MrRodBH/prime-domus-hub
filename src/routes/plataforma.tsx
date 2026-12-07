import { createFileRoute } from "@tanstack/react-router";
import { PlatformLanding } from "@/components/platform/PlatformLanding";
import { PLATFORM_DESCRIPTION, PLATFORM_TITLE } from "@/lib/home-seo";
import {
  PLATFORM_FEATURES,
  PLATFORM_LANDING_PATH,
  PLATFORM_PUBLIC_ORIGIN,
} from "@/lib/platform-landing";

const PAGE_URL = `${PLATFORM_PUBLIC_ORIGIN}${PLATFORM_LANDING_PATH}`;

export const Route = createFileRoute("/plataforma")({
  head: () => ({
    meta: [
      { title: PLATFORM_TITLE },
      { name: "description", content: PLATFORM_DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:title", content: PLATFORM_TITLE },
      { property: "og:description", content: PLATFORM_DESCRIPTION },
      { property: "og:url", content: PAGE_URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "canonical", href: PAGE_URL },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Real One",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          url: PAGE_URL,
          description: PLATFORM_DESCRIPTION,
          inLanguage: "pt-BR",
          featureList: PLATFORM_FEATURES.map((feature) => feature.name),
        }),
      },
    ],
  }),
  component: PlatformLanding,
});
