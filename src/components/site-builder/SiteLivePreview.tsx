import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { SITE_PREVIEW_MESSAGE, SITE_PREVIEW_READY } from "@/lib/site-templates/preview-channel";
import type { SiteModel } from "@/lib/site-templates/model";

const DEVICES = [
  { key: "desktop", label: "Computador", width: 1280, Icon: Monitor },
  { key: "tablet", label: "Tablet", width: 768, Icon: Tablet },
  { key: "mobile", label: "Celular", width: 390, Icon: Smartphone },
] as const;
export type PreviewDevice = (typeof DEVICES)[number]["key"];

/** Live preview: the real template pages in a frame, updated as the person types. Nothing is saved or published by it. */
export function SiteLivePreview({ model, device, onDevice, height = 620 }: {
  model: SiteModel; device: PreviewDevice; onDevice: (device: PreviewDevice) => void; height?: number;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [boxWidth, setBoxWidth] = useState(0);
  const latest = useRef(model);
  latest.current = model;

  useEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if ((event.data as { type?: unknown } | null)?.type !== SITE_PREVIEW_READY) return;
      setReady(true);
      frame.current?.contentWindow?.postMessage({ type: SITE_PREVIEW_MESSAGE, model: latest.current }, window.location.origin);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: SITE_PREVIEW_MESSAGE, model }, window.location.origin);
  }, [model, ready]);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver((entries) => setBoxWidth(entries[0].contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const width = DEVICES.find((d) => d.key === device)!.width;
  const scale = boxWidth > 0 ? Math.min(1, boxWidth / width) : 1;

  return (
    <section aria-label="Prévia do site" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">Prévia do seu site</h2>
          <p className="text-xs text-muted-foreground">Atualiza enquanto você edita. Nada é publicado até você confirmar.</p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Tamanho da tela">
          {DEVICES.map(({ key, label, Icon }) => (
            <button key={key} type="button" aria-pressed={device === key} title={label} onClick={() => onDevice(key)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${device === key ? "border-foreground bg-foreground text-background" : "bg-background hover:bg-muted"}`}>
              <Icon className="size-4" aria-hidden /><span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div ref={box} className="flex justify-center overflow-hidden rounded-xl border bg-muted/40" style={{ height }}>
        <div style={{ width: width * scale, height }} className="overflow-hidden bg-white shadow-sm">
          <iframe ref={frame} title="Prévia do site" src="/previa-site" className="block border-0"
            style={{ width, height: height / scale, transform: `scale(${scale})`, transformOrigin: "top left" }} />
        </div>
      </div>
    </section>
  );
}
