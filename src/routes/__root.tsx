import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  redirect,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { buildBrandingCss } from "../lib/website-branding-css";
import appCss from "../styles.css?url";
import { PLATFORM_NAME, PLATFORM_FAVICON } from "../lib/brand-assets";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { structuredLog } from "../lib/structured-log";
import { loadRequiredPublicRootDataForPath, shouldRedirectToPlatformAccess } from "../lib/public-tenant-read-guards";
import { getPublicEntryResolutionReason } from "../lib/api/public-entry.functions";
import type { PublicTrackingSnapshotDto } from "../lib/tracking/tracking-contracts";

type RootLoaderData = {
  tenantIndependent: boolean;
  tenantLogin: boolean;
  sitePending: boolean;
  unreservedPlatformAddress: boolean;
  faviconUrl: string | null;
  tracking: PublicTrackingSnapshotDto | null;
  brandingV2: Record<string, string | undefined>;
  seoGlobal: Record<string, string | undefined>;
  siteName: string;
};
import { WhatsAppFab } from "../components/site/WhatsAppFab";
import { CmsPreviewOverlay } from "../components/site/CmsPreviewOverlay";
import { CampaignRenderer } from "../components/site/CampaignRenderer";
import { PublicTrackingRuntime } from "../components/site/PublicTrackingRuntime";
import { Toaster } from "../components/ui/sonner";
import { SiteEmConfiguracao } from "../components/site/SiteEmConfiguracao";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          O endereço informado não existe ou foi alterado.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  structuredLog({
    level: "error",
    event: "browser.root_boundary_failed",
    code: "tanstack_root_error",
    route: "browser",
    context: { boundary: "tanstack_root_error_component" },
    error,
  });
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Não foi possível carregar esta página
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ocorreu uma falha inesperada. Tente novamente ou volte ao início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Voltar ao início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: async ({ location }) => {
    if (location.pathname !== "/") return;
    const reason = await getPublicEntryResolutionReason();
    if (shouldRedirectToPlatformAccess(location.pathname, reason)) {
      throw redirect({ to: "/auth", replace: true });
    }
  },
  loader: async ({ location, context }): Promise<RootLoaderData> => {
    let pendingName = null as string | null;
    let unreservedPlatformAddress = false;
    const publicRootData = await loadRequiredPublicRootDataForPath(
      location.pathname,
      async () => {
        const state = await context.queryClient.ensureQueryData({
          queryKey: ["public-site-state"],
          queryFn: async () => {
            const { obterSitePublico } = await import("../lib/api/site.functions");
            return obterSitePublico();
          },
        });
        if (state.status === "pending") {
          pendingName = state.siteName || "Imobiliária";
          return null;
        }
        if (state.status === "unreserved") {
          unreservedPlatformAddress = true;
          return null;
        }
        return state.settings;
      },
      async () => {
        if (pendingName !== null || unreservedPlatformAddress) return null;
        const { getPublicTrackingSnapshot } = await import("../lib/api/tenant-tracking.functions");
        return getPublicTrackingSnapshot();
      },
    );

    if (!publicRootData) {
      return {
        tenantIndependent: true as const,
        tenantLogin: /^\/[^/]+\/auth\/?$/.test(location.pathname),
        sitePending: false,
        unreservedPlatformAddress: false,
        faviconUrl: PLATFORM_FAVICON,
        tracking: null,
        brandingV2: {},
        seoGlobal: {},
        siteName: PLATFORM_NAME,
      };
    }

    const { settings, meta: tracking } = publicRootData;
    if (unreservedPlatformAddress) {
      return {
        tenantIndependent: true as const,
        tenantLogin: false,
        sitePending: false,
        unreservedPlatformAddress: true,
        faviconUrl: PLATFORM_FAVICON,
        tracking: null,
        brandingV2: {},
        seoGlobal: {},
        siteName: PLATFORM_NAME,
      };
    }
    if (!settings) {
      // The company exists but has not published its website yet.
      return {
        tenantIndependent: false as const,
        tenantLogin: false,
        sitePending: true,
        unreservedPlatformAddress: false,
        faviconUrl: null,
        tracking: null,
        brandingV2: {},
        seoGlobal: {},
        siteName: pendingName ?? "Imobiliária",
      };
    }

    return {
      tenantIndependent: false as const,
      tenantLogin: false,
      sitePending: false,
      unreservedPlatformAddress: false,
      faviconUrl: settings.branding.favicon_url ?? null,
      tracking,
      brandingV2: (settings.branding_v2 ?? {}) as Record<string, string | undefined>,
      seoGlobal: (settings.seo_global ?? {}) as Record<string, string | undefined>,
      siteName: settings.branding.site_name || "Imóveis",
    };
  },
  head: ({ loaderData }) => {
    const seo = (loaderData?.seoGlobal ?? {}) as Record<string, string | undefined>;
    const bv2 = (loaderData?.brandingV2 ?? {}) as Record<string, string | undefined>;
    const platform = loaderData?.tenantIndependent !== false;
    const siteName = loaderData?.siteName || (platform ? PLATFORM_NAME : "Imóveis");
    const pending = loaderData?.sitePending === true;
    const unreserved = loaderData?.unreservedPlatformAddress === true;
    const title = unreserved
      ? "Endereço ainda não utilizado — Real One"
      : platform ? PLATFORM_NAME : pending ? `${siteName} — site em configuração` : seo.default_title || siteName;
    const description = unreserved
      ? "Este endereço ainda não está em uso. Conheça a demonstração e os planos da plataforma Real One para imobiliárias."
      : platform
        ? "Real One — plataforma de gestão e tecnologia com IA para imobiliárias."
        : seo.default_description || "";
    const favicon = loaderData?.tenantLogin ? null : loaderData?.faviconUrl || (platform ? PLATFORM_FAVICON : null);
    const links: Array<Record<string, unknown>> = [
      { rel: "stylesheet", href: appCss },
      ...(favicon ? [{ rel: "icon", href: favicon }] : []),
      ...(!platform && favicon ? [{ rel: "apple-touch-icon", href: favicon }] : []),
    ];
    const fontFamilies: string[] = [];
    if (bv2.font_primary) fontFamilies.push(`${bv2.font_primary}:wght@400;500;600;700`);
    if (bv2.font_secondary && bv2.font_secondary !== bv2.font_primary)
      fontFamilies.push(`${bv2.font_secondary}:wght@400;500;600`);
    if (fontFamilies.length > 0) {
      links.push({ rel: "preconnect", href: "https://fonts.googleapis.com" });
      links.push({
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      });
      links.push({
        rel: "stylesheet",
        href: `https://fonts.googleapis.com/css2?${fontFamilies
          .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}`)
          .join("&")}&display=swap`,
      });
    }
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title },
        { name: "description", content: description },
        ...(seo.keywords
          ? [{ name: "keywords", content: seo.keywords } as Record<string, string>]
          : []),
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: siteName },
        { property: "og:locale", content: "pt_BR" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { name: "twitter:card", content: "summary_large_image" },
        ...(seo.twitter_handle
          ? [{ name: "twitter:site", content: seo.twitter_handle } as Record<string, string>]
          : []),
        { name: "theme-color", content: bv2.color_primary || "#0b3a3a" },
        ...(pending || unreserved ? [{ name: "robots", content: "noindex" }] : []),
      ],
      links,
      scripts: platform || pending ? [] : [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "RealEstateAgent",
            name: siteName,
            description,
          }),
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});


function RootShell({ children }: { children: ReactNode }) {
  const loaderData = Route.useLoaderData();
  const brandingCss = buildBrandingCss(
    loaderData?.brandingV2 as Record<string, string | undefined>,
  );
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
        {brandingCss ? <style dangerouslySetInnerHTML={{ __html: brandingCss }} /> : null}
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const loaderData = Route.useLoaderData();
  const router = useRouter();
  const preview = new URLSearchParams(router.state.location.searchStr).get("__preview") === "1";

  useEffect(() => {
    if (loaderData.tenantIndependent || preview) return;
    import("../lib/attribution").then((m) => m.captureAttribution()).catch(() => {});
    return router.subscribe("onResolved", () => {
      import("../lib/attribution").then((m) => m.captureAttribution()).catch(() => {});
    });
  }, [loaderData.tenantIndependent, preview, router]);

  if (loaderData.sitePending) {
    return <SiteEmConfiguracao name={loaderData.siteName} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      {loaderData.tenantIndependent ? null : <CmsPreviewOverlay />}
      <Outlet />
      {loaderData.tenantIndependent ? null : <WhatsAppFab />}
      {loaderData.tenantIndependent || preview ? null : <CampaignRenderer />}
      {loaderData.tenantIndependent || preview || !loaderData.tracking ? null : (
        <PublicTrackingRuntime snapshot={loaderData.tracking} />
      )}
      <Toaster />
    </QueryClientProvider>
  );
}
