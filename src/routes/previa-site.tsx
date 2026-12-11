import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { TemplateHome } from "@/components/site-templates/TemplateSite";
import { SITE_PREVIEW_MESSAGE, SITE_PREVIEW_READY, isSitePreviewModel } from "@/lib/site-templates/preview-channel";
import type { SiteModel } from "@/lib/site-templates/model";

// Frame used by the website builder: it shows only what the builder screen sends
// from the same address, never stored data, so it needs no company or sign-in.
export const Route = createFileRoute("/previa-site")({
  head: () => ({ meta: [{ title: "Prévia do site" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: SitePreviewFrame,
});

function SitePreviewFrame() {
  const [model, setModel] = useState<SiteModel | null>(null);
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const data = event.data as { type?: unknown; model?: unknown } | null;
      if (!data || data.type !== SITE_PREVIEW_MESSAGE || !isSitePreviewModel(data.model)) return;
      setModel({ ...data.model, preview: true });
    }
    window.addEventListener("message", receive);
    if (window.parent !== window) window.parent.postMessage({ type: SITE_PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);

  const fonts = model ? [...new Set([model.fonts.heading, model.fonts.body])] : [];
  if (!model) return <div className="flex min-h-screen items-center justify-center bg-white text-sm text-neutral-500" role="status">Preparando a prévia…</div>;
  return (
    <>
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@300;400;500;600;700`).join("&")}&display=swap`} />
      <TemplateHome model={model} />
    </>
  );
}
