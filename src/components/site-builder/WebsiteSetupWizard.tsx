import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, ChevronLeft, ChevronRight, ImagePlus, Loader2, Mail, Rocket, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { SiteLivePreview, type PreviewDevice } from "./SiteLivePreview";
import {
  DEFAULT_SITE_PAGES, SITE_PAGES, SITE_PALETTES, SITE_PALETTE_IDS, SITE_TEMPLATES, SITE_TEMPLATE_IDS,
  isHexColor, isSitePaletteId, paletteToConfiguration, resolveTemplate,
  type SitePageKey, type SitePaletteId, type SiteTemplateId,
} from "@/lib/site-templates/catalog";
import { DEFAULT_HERO_CTA, DEFAULT_HERO_TITLE, modelFromSnapshot } from "@/lib/site-templates/model";
import { builderErrorMessage, normalizeSocialInput, publishBlockers } from "@/lib/site-templates/builder";
import { updateWebsiteStarterMenu } from "@/lib/website-builder-state";
import {
  getTenantConfigurationDraft, getTenantWebsitePreviewTarget, publishTenantConfiguration, saveTenantConfigurationDraft,
} from "@/lib/api/tenant-configuration.functions";
import { obterSiteSettingsPreview } from "@/lib/api/site-versions.functions";
import { createUploadTarget } from "@/lib/api/uploads.functions";
import { registrarMidia } from "@/lib/api/media.functions";

const STEPS = ["Modelo", "Identidade visual", "Capa", "Menu", "Rodapé e contatos", "E-mail", "Prévia e publicação"] as const;
const LAST = STEPS.length - 1;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
type MediaSlot = "primary_logo" | "favicon" | "hero_image";
type Snapshot = Record<string, unknown>;

const text = (snapshot: Snapshot, key: string) => (typeof snapshot[key] === "string" ? (snapshot[key] as string) : "");
const heroOf = (snapshot: Snapshot) =>
  (typeof snapshot.home_hero === "object" && snapshot.home_hero !== null ? snapshot.home_hero : {}) as Record<string, unknown>;

function TemplateThumb({ id }: { id: SiteTemplateId }) {
  const c = SITE_PALETTES[SITE_TEMPLATES[id].palette].colors;
  const bar = <div className="flex items-center justify-between px-2 py-1.5" style={{ background: id === "busca" ? c.primary : c.background, borderBottom: `1px solid ${c.surface}` }}>
    <span className="h-1.5 w-6 rounded-full" style={{ background: id === "busca" ? c.background : c.text }} />
    <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-1 w-3 rounded-full" style={{ background: c.muted }} />)}</span>
  </div>;
  const photo = "linear-gradient(135deg, #8d99a6, #c9d1d9)";
  const cards = (n: number, round = false) => <div className="flex gap-1.5 px-2 py-2">{Array.from({ length: n }).map((_, i) => <span key={i} className={`h-6 flex-1 ${round ? "rounded-md" : ""}`} style={{ background: c.surface, border: `1px solid ${c.secondary}` }} />)}</div>;
  let body: ReactNode;
  if (id === "minimalista") body = <><div className="flex gap-2 px-2 py-2"><div className="flex-1 space-y-1 pt-2"><span className="block h-1.5 w-full rounded-full" style={{ background: c.text }} /><span className="block h-1.5 w-2/3 rounded-full" style={{ background: c.text }} /><span className="mt-2 block h-2.5 w-8" style={{ background: c.primary }} /></div><span className="h-14 flex-1" style={{ background: photo }} /></div>{cards(3)}</>;
  else if (id === "exclusive") body = <><div className="flex h-16 flex-col items-center justify-center gap-1" style={{ background: "linear-gradient(#1b1b1f, #3a3a40)" }}><span className="h-px w-5" style={{ background: c.accent }} /><span className="h-1.5 w-16 rounded-full bg-white" /><span className="h-2.5 w-8 border" style={{ borderColor: c.accent }} /></div>{cards(3)}</>;
  else if (id === "urbano") body = <><div className="mx-2 mt-2 flex h-14 items-end rounded-lg p-1.5" style={{ background: photo }}><span className="h-1.5 w-14 rounded-full bg-white" /></div><span className="mx-auto -mt-1.5 block h-3 w-20 rounded-full border bg-white shadow-sm" />{cards(3, true)}</>;
  else if (id === "busca") body = <><div className="flex h-16 flex-col items-center justify-center gap-1.5" style={{ background: c.primary }}><span className="h-1.5 w-16 rounded-full bg-white" /><span className="flex h-3.5 w-24 items-center justify-end rounded bg-white pr-0.5"><span className="h-2.5 w-5 rounded-sm" style={{ background: c.accent }} /></span></div>{cards(4)}</>;
  else if (id === "editorial") body = <><div className="space-y-1.5 px-2 py-2 text-center"><span className="mx-auto block h-2 w-24 rounded-full" style={{ background: c.text }} /><span className="mx-auto block h-2 w-16 rounded-full" style={{ background: c.text }} /><span className="block h-9 w-full" style={{ background: photo }} /></div><div className="flex gap-1.5 px-2 pb-2"><span className="h-6 flex-[2]" style={{ background: c.surface }} /><span className="h-6 flex-1" style={{ background: c.surface }} /></div></>;
  else body = <><div className="flex h-16 items-center px-2" style={{ background: photo }}><div className="w-16 space-y-1 border-t-2 bg-white p-1.5" style={{ borderTopColor: c.accent }}><span className="block h-1.5 w-full rounded-full" style={{ background: c.text }} /><span className="block h-2.5 w-6" style={{ background: c.primary }} /></div></div>{cards(3)}</>;
  return (
    <div className="overflow-hidden rounded-md border" style={{ background: c.background }} aria-hidden>
      {id === "classico" && <div className="h-1.5" style={{ background: c.primary }} />}
      {id === "editorial" ? <div className="flex justify-center py-1.5" style={{ borderBottom: `1px solid ${c.surface}` }}><span className="h-1.5 w-8 rounded-full" style={{ background: c.text }} /></div> : id === "exclusive" ? null : bar}
      {body}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-sm font-medium">{label}</span>{children}{hint && <span className="block text-xs text-muted-foreground">{hint}</span>}</label>;
}

function ImageField({ label, hint, url, busy, onPick, onRemove, wide }: {
  label: string; hint: string; url: string | null; busy: boolean; onPick: (file: File) => void; onRemove: () => void; wide?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className={`flex items-center justify-center overflow-hidden rounded-lg border bg-muted/40 ${wide ? "h-24 w-40" : "size-24"}`}>
          {url ? <img src={url} alt="" className={`size-full ${wide ? "object-cover" : "object-contain p-2"}`} /> : <ImagePlus className="size-6 text-muted-foreground" aria-hidden />}
        </div>
        <div className="space-y-2">
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" aria-label={label}
            onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) onPick(file); }} />
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
              {busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}{url ? "Trocar imagem" : "Enviar imagem"}
            </Button>
            {url && <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onRemove}><Trash2 className="mr-1 size-4" />Remover</Button>}
          </div>
          <p className="max-w-xs text-xs text-muted-foreground">{hint}</p>
        </div>
      </div>
    </div>
  );
}

export function WebsiteSetupWizard() {
  const stateFn = useServerFn(getTenantConfigurationDraft);
  const saveFn = useServerFn(saveTenantConfigurationDraft);
  const publishFn = useServerFn(publishTenantConfiguration);
  const mediaFn = useServerFn(obterSiteSettingsPreview);
  const targetFn = useServerFn(createUploadTarget);
  const registerFn = useServerFn(registrarMidia);
  const addressFn = useServerFn(getTenantWebsitePreviewTarget);
  const qc = useQueryClient();

  const state = useQuery({ queryKey: ["website-setup-state"], queryFn: () => stateFn(), retry: false });
  const savedMedia = useQuery({ queryKey: ["website-setup-media"], queryFn: () => mediaFn(), retry: false, staleTime: 10 * 60_000 });
  const address = useQuery({ queryKey: ["website-preview-target"], queryFn: () => addressFn(), retry: false });

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [step, setStep] = useState(0);
  const [device, setDevice] = useState<PreviewDevice>("desktop");
  const [media, setMedia] = useState<Record<MediaSlot, string | null>>({ primary_logo: null, favicon: null, hero_image: null });
  const [uploading, setUploading] = useState<MediaSlot | null>(null);
  const [confirming, setConfirming] = useState(false);
  const lastSaved = useRef("");

  useEffect(() => {
    if (!state.data || snapshot) return;
    const initial = state.data.snapshot as Snapshot;
    setSnapshot(initial);
    lastSaved.current = JSON.stringify(initial);
    setStep(Math.min(Math.max(Number(initial.website_setup_step ?? 0), 0), LAST));
  }, [state.data, snapshot]);

  useEffect(() => {
    const data = savedMedia.data;
    if (!data) return;
    setMedia((current) => ({
      primary_logo: current.primary_logo ?? data.branding.logo_url ?? null,
      favicon: current.favicon ?? (snapshot?.favicon ? data.branding.favicon_url ?? null : null),
      hero_image: current.hero_image ?? (snapshot?.hero_image ? data.home_hero.image_url ?? null : null),
    }));
  }, [savedMedia.data, snapshot?.favicon, snapshot?.hero_image]);

  const model = useMemo(
    () => (snapshot ? modelFromSnapshot(snapshot, { logoUrl: snapshot.primary_logo ? media.primary_logo : null, heroUrl: snapshot.hero_image ? media.hero_image : null }) : null),
    [snapshot, media],
  );

  const save = useMutation({
    mutationFn: async ({ nextStep, publish }: { nextStep: number; publish: boolean }) => {
      if (!snapshot || !state.data) throw new Error("Aguarde o carregamento do site.");
      const candidate: Snapshot = {
        ...snapshot,
        website_setup_step: nextStep,
        website_setup_status: publish ? "draft_ready" : "in_progress",
      };
      for (const key of ["instagram", "facebook", "linkedin", "youtube"]) candidate[key] = normalizeSocialInput(key, text(candidate, key));
      for (const key of ["trade_name", "primary_email", "primary_phone", "whatsapp"]) candidate[key] = text(candidate, key).trim();
      candidate.menu_items = updateWebsiteStarterMenu(candidate.menu_items, Array.isArray(candidate.website_selected_pages) ? candidate.website_selected_pages as string[] : DEFAULT_SITE_PAGES);
      if (publish) {
        candidate.default_meta_title = text(candidate, "default_meta_title") || text(candidate, "trade_name").slice(0, 70);
      }
      const expectedRevision = state.data.expectedRevision;
      await saveFn({ data: { snapshot: candidate, expectedRevision, notes: publish ? "Construtor de site — publicação" : `Construtor de site — etapa ${nextStep + 1}` } });
      if (publish) await publishFn({ data: { expectedRevision } });
      return { candidate, nextStep, publish };
    },
    onSuccess: async ({ candidate, nextStep, publish }) => {
      setSnapshot(candidate);
      setStep(nextStep);
      lastSaved.current = JSON.stringify(candidate);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["website-setup-state"] }),
        qc.invalidateQueries({ queryKey: ["website-preview-target"] }),
      ]);
      toast.success(publish ? "Site publicado." : "Rascunho salvo. O site publicado não foi alterado.");
    },
    onError: (error) => toast.error(builderErrorMessage(error)),
  });

  async function upload(slot: MediaSlot, file: File) {
    if (!file.type.startsWith("image/")) return void toast.error("Envie um arquivo de imagem (PNG, JPG, WEBP ou SVG).");
    if (file.size > MAX_IMAGE_BYTES) return void toast.error("A imagem deve ter no máximo 8 MB.");
    setUploading(slot);
    try {
      const target = await targetFn({ data: { domain: "media", originalFileName: file.name, mimeType: file.type, size: file.size } });
      const sent = await supabase.storage.from(target.bucket).upload(target.path, file, { upsert: false, contentType: file.type });
      if (sent.error) throw new Error("upload_failed");
      const row = await registerFn({ data: { uploadTargetId: target.targetId, nome: file.name.slice(0, 300), originalFileName: file.name.slice(0, 300), tipo: "image", mime_type: file.type, tamanho: file.size } });
      setMedia((current) => ({ ...current, [slot]: URL.createObjectURL(file) }));
      setSnapshot((current) => (current ? { ...current, [slot]: row.id } : current));
    } catch {
      toast.error("Não foi possível enviar a imagem. Tente novamente.");
    } finally {
      setUploading(null);
    }
  }

  if (state.isError && !snapshot) {
    return <div role="alert" className="space-y-3 rounded-xl border border-destructive/40 bg-card p-6"><p>Não foi possível carregar o site. {builderErrorMessage(state.error)}</p><Button variant="outline" onClick={() => void state.refetch()}>Tentar novamente</Button></div>;
  }
  if (state.isPending || !snapshot || !model) return <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground" role="status">Carregando o construtor de site…</div>;

  const busy = save.isPending || state.isFetching || uploading !== null;
  const set = (patch: Snapshot) => setSnapshot((current) => (current ? { ...current, ...patch } : current));
  const setHero = (patch: Record<string, unknown>) => set({ home_hero: { ...heroOf(snapshot), ...patch } });
  const hero = heroOf(snapshot);
  const heroTitle = Array.isArray(hero.title_lines) ? (hero.title_lines as string[]).join(" ") : "";
  const templateId = resolveTemplate(snapshot.website_theme).id;
  const paletteId: SitePaletteId = isSitePaletteId(snapshot.website_palette) ? snapshot.website_palette : SITE_TEMPLATES[templateId].palette;
  const palette = SITE_PALETTES[paletteId];
  const accent = isHexColor(snapshot.accent_color) ? snapshot.accent_color : palette.colors.accent;
  const pages = (Array.isArray(snapshot.website_selected_pages) ? snapshot.website_selected_pages : DEFAULT_SITE_PAGES) as SitePageKey[];
  const unsaved = lastSaved.current !== JSON.stringify(snapshot);
  const blockers = publishBlockers(snapshot);
  const published = state.data?.published ?? null;
  const hasDraft = !!state.data?.draft;
  const siteUrl = address.data?.url ?? null;

  function chooseTemplate(id: SiteTemplateId) {
    const next = SITE_TEMPLATES[id];
    // Keep a palette the person picked on purpose; otherwise follow the template's suggestion.
    const followSuggestion = paletteId === SITE_TEMPLATES[templateId].palette && accent === palette.colors.accent;
    set({
      website_theme: id, heading_font: next.headingFont, body_font: next.bodyFont,
      ...(followSuggestion ? { website_palette: next.palette, ...paletteToConfiguration(SITE_PALETTES[next.palette].colors) } : {}),
    });
  }
  const choosePalette = (id: SitePaletteId) => set({ website_palette: id, ...paletteToConfiguration(SITE_PALETTES[id].colors) });
  const chooseAccent = (value: string) => set({ website_palette: paletteId, ...paletteToConfiguration(palette.colors, value) });
  function togglePage(key: SitePageKey, on: boolean) {
    const next = SITE_PAGES.map((p) => p.key).filter((k) => (k === key ? on : pages.includes(k)));
    set({ website_selected_pages: next });
  }
  const inputFor = (key: string, props: React.ComponentProps<typeof Input> = {}) =>
    <Input value={text(snapshot, key)} onChange={(e) => set({ [key]: e.target.value })} {...props} />;

  const preview = <SiteLivePreview model={model} device={device} onDevice={setDevice} height={step === LAST ? 720 : 620} />;

  return (
    <section className="rounded-xl border bg-card" aria-labelledby="website-builder-title">
      <header className="border-b p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 id="website-builder-title" className="font-display text-2xl">Construtor de site</h1>
            <p className="mt-1 text-sm text-muted-foreground">Escolha um modelo, personalize e publique. Você pode sair e continuar depois; nada vai ao ar sem a sua confirmação.</p>
          </div>
          <p className={`rounded-full px-3 py-1 text-xs font-medium ${published && !hasDraft && !unsaved ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`} role="status">
            {unsaved ? "Alterações não salvas" : published ? (hasDraft ? "Publicado · há um rascunho mais novo" : "Site publicado") : "Rascunho · ainda não publicado"}
          </p>
        </div>
        <ol className="mt-5 flex flex-wrap gap-2" aria-label="Etapas">
          {STEPS.map((label, index) => (
            <li key={label}>
              <button type="button" disabled={busy} aria-current={index === step ? "step" : undefined} onClick={() => setStep(index)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${index === step ? "border-foreground bg-foreground text-background" : "hover:bg-muted"}`}>
                <span className={`grid size-4 place-items-center rounded-full text-[10px] ${index === step ? "bg-background text-foreground" : "bg-muted"}`}>{index < step ? <Check className="size-3" /> : index + 1}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
      </header>

      <div className={`grid gap-6 p-5 ${step === LAST ? "" : "xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]"}`}>
        <fieldset disabled={save.isPending} className="min-w-0 space-y-5">
          {step === 0 && (
            <div className="space-y-4">
              <div><h2 className="font-semibold">Escolha o modelo do seu site</h2><p className="text-sm text-muted-foreground">Clique em um modelo para ver a prévia ao lado. Você pode trocar quando quiser, sem perder textos e imagens.</p></div>
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Modelo do site">
                {SITE_TEMPLATE_IDS.map((id) => {
                  const t = SITE_TEMPLATES[id];
                  const active = id === templateId;
                  return (
                    <button key={id} type="button" role="radio" aria-checked={active} onClick={() => chooseTemplate(id)}
                      className={`space-y-2 rounded-xl border p-3 text-left transition ${active ? "border-foreground ring-2 ring-foreground" : "hover:border-foreground/40"}`}>
                      <TemplateThumb id={id} />
                      <span className="flex items-center justify-between gap-2"><span className="font-semibold">{t.name}</span>{active && <Check className="size-4" aria-hidden />}</span>
                      <span className="block text-xs text-muted-foreground">{t.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <Field label="Nome da imobiliária" hint="Aparece no topo do site quando não há logomarca, no rodapé e no título da página.">{inputFor("trade_name", { maxLength: 160, placeholder: "Ex.: Imobiliária Horizonte" })}</Field>
              <ImageField label="Logomarca" hint="PNG com fundo transparente funciona melhor. Até 8 MB." url={snapshot.primary_logo ? media.primary_logo : null} busy={uploading === "primary_logo"}
                onPick={(file) => void upload("primary_logo", file)} onRemove={() => set({ primary_logo: null })} />
              <ImageField label="Ícone da aba do navegador" hint="Imagem quadrada pequena (favicon). Opcional." url={snapshot.favicon ? media.favicon : null} busy={uploading === "favicon"}
                onPick={(file) => void upload("favicon", file)} onRemove={() => set({ favicon: null })} />
              <div className="space-y-2">
                <p className="text-sm font-medium">Paleta de cores</p>
                <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Paleta de cores">
                  {SITE_PALETTE_IDS.map((id) => {
                    const p = SITE_PALETTES[id];
                    const active = id === paletteId;
                    return (
                      <button key={id} type="button" role="radio" aria-checked={active} onClick={() => choosePalette(id)}
                        className={`flex items-center gap-3 rounded-lg border p-2.5 text-left text-sm transition ${active ? "border-foreground ring-2 ring-foreground" : "hover:border-foreground/40"}`}>
                        <span className="flex overflow-hidden rounded-md border" aria-hidden>
                          {[p.colors.background, p.colors.primary, p.colors.accent, p.colors.text].map((color, i) => <span key={i} className="h-7 w-4" style={{ background: color }} />)}
                        </span>
                        <span className="font-medium">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Label htmlFor="builder-accent" className="text-sm font-medium">Cor de destaque</Label>
                <input id="builder-accent" type="color" value={accent} onChange={(e) => chooseAccent(e.target.value)} className="h-10 w-14 cursor-pointer rounded-md border bg-background p-1" />
                {accent !== palette.colors.accent && <Button type="button" variant="ghost" size="sm" onClick={() => choosePalette(paletteId)}>Voltar à cor da paleta</Button>}
                <p className="w-full text-xs text-muted-foreground">Usada em botões e detalhes. Se quiser, troque pela cor da sua marca.</p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div><h2 className="font-semibold">Capa do site</h2><p className="text-sm text-muted-foreground">É a primeira coisa que o visitante vê ao entrar.</p></div>
              <Field label="Título principal"><Textarea rows={2} maxLength={120} value={heroTitle} placeholder={DEFAULT_HERO_TITLE} onChange={(e) => setHero({ title_lines: e.target.value ? [e.target.value.replace(/\n+/g, " ")] : [] })} /></Field>
              <Field label="Frase de apoio" hint="Opcional."><Textarea rows={2} maxLength={220} value={typeof hero.subtitle === "string" ? hero.subtitle : ""} placeholder="Ex.: Apartamentos e casas selecionados, com atendimento do início ao fim." onChange={(e) => setHero({ subtitle: e.target.value })} /></Field>
              <Field label="Texto pequeno acima do título" hint="Opcional. Ex.: sua cidade ou especialidade."><Input maxLength={60} value={typeof hero.eyebrow === "string" ? hero.eyebrow : ""} onChange={(e) => setHero({ eyebrow: e.target.value })} /></Field>
              <Field label="Texto do botão"><Input maxLength={30} value={typeof hero.cta_primary === "string" ? hero.cta_primary : ""} placeholder={DEFAULT_HERO_CTA} onChange={(e) => setHero({ cta_primary: e.target.value })} /></Field>
              <ImageField wide label="Imagem da capa" hint="Foto horizontal de boa qualidade (ideal: 1920 px de largura). Sem imagem, o modelo usa uma foto padrão." url={snapshot.hero_image ? media.hero_image : null} busy={uploading === "hero_image"}
                onPick={(file) => void upload("hero_image", file)} onRemove={() => set({ hero_image: null })} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div><h2 className="font-semibold">Menu do site</h2><p className="text-sm text-muted-foreground">Ative ou desative as páginas que aparecem no menu.</p></div>
              <ul className="divide-y rounded-xl border">
                {SITE_PAGES.map((page) => (
                  <li key={page.key} className="flex items-center justify-between gap-4 p-4">
                    <Label htmlFor={`page-${page.key}`} className="font-medium">{page.label}</Label>
                    <Switch id={`page-${page.key}`} checked={pages.includes(page.key)} onCheckedChange={(on) => togglePage(page.key, on)} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div><h2 className="font-semibold">Rodapé e contatos</h2><p className="text-sm text-muted-foreground">Preencha só o que quiser mostrar; campos vazios não aparecem no site.</p></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="WhatsApp" hint="Com DDD. Ex.: (31) 98888-0000">{inputFor("whatsapp", { inputMode: "tel", maxLength: 40 })}</Field>
                <Field label="Telefone">{inputFor("primary_phone", { inputMode: "tel", maxLength: 40 })}</Field>
                <Field label="E-mail de contato">{inputFor("primary_email", { type: "email", maxLength: 254 })}</Field>
                <Field label="CRECI">{inputFor("creci_or_registration", { maxLength: 100 })}</Field>
              </div>
              <Field label="Endereço">{inputFor("address", { maxLength: 500, placeholder: "Rua, número, bairro" })}</Field>
              <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                <Field label="Cidade">{inputFor("city", { maxLength: 120 })}</Field>
                <Field label="Estado">{inputFor("state", { maxLength: 80, placeholder: "MG" })}</Field>
              </div>
              <Field label="Apresentação da imobiliária" hint="Aparece na página inicial e no rodapé.">
                <Textarea rows={4} maxLength={1200} value={text(snapshot, "institutional_description")} onChange={(e) => set({ institutional_description: e.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                {([["instagram", "Instagram"], ["facebook", "Facebook"], ["linkedin", "LinkedIn"], ["youtube", "YouTube"]] as const).map(([key, label]) => (
                  <Field key={key} label={label}>{inputFor(key, { maxLength: 1000, placeholder: key === "instagram" ? "@suaimobiliaria" : "Endereço da página", onBlur: (e) => set({ [key]: normalizeSocialInput(key, e.target.value) }) })}</Field>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex gap-4 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
                <Mail className="mt-0.5 size-6 shrink-0" aria-hidden />
                <div className="space-y-3 text-sm">
                  <h2 className="text-base font-semibold">A plataforma não fornece contas de e-mail</h2>
                  <p>O Real One cuida do seu site, da hospedagem e da publicação. Caixas de e-mail (como contato@suaimobiliaria.com.br) <strong>não fazem parte do serviço</strong>.</p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Continue usando o e-mail que você já tem, ou contrate um serviço de e-mail como Google Workspace, Microsoft 365 ou Zoho Mail.</li>
                    <li>Conectar o seu domínio ao site não altera o e-mail que já funciona nele, desde que as configurações de e-mail do domínio sejam mantidas.</li>
                    <li>As mensagens enviadas pelos formulários do site chegam no painel, em Leads.</li>
                  </ul>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">E-mail de contato exibido no site: <strong>{text(snapshot, "primary_email") || "nenhum informado"}</strong>. Você pode alterar na etapa Rodapé e contatos.</p>
            </div>
          )}

          {step === LAST && (
            <div className="space-y-5">
              {preview}
              <div className="rounded-xl border p-5">
                <h2 className="font-semibold">Publicar o site</h2>
                <p className="mt-1 text-sm text-muted-foreground">Confira a prévia acima no computador, no tablet e no celular. Ao publicar, esta versão passa a ser a que os visitantes veem.</p>
                {blockers.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1 rounded-lg border border-amber-300 bg-amber-50 p-4 pl-8 text-sm text-amber-950" role="alert">
                    {blockers.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button type="button" disabled={busy || blockers.length > 0} onClick={() => setConfirming(true)}><Rocket className="mr-2 size-4" />{published ? "Publicar alterações" : "Publicar site"}</Button>
                  <Button type="button" variant="outline" disabled={busy || !unsaved} onClick={() => save.mutate({ nextStep: step, publish: false })}>Salvar rascunho</Button>
                </div>
                {published && (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {siteUrl
                      ? <>Seu site está no ar em <a className="font-medium underline" href={siteUrl} target="_blank" rel="noopener noreferrer">{siteUrl.replace(/^https:\/\/|\/$/g, "")}</a>.</>
                      : <>O site já está publicado. Para que as pessoas possam acessá-lo, <a className="font-medium underline" href={typeof window === "undefined" ? "#" : window.location.pathname.replace(/\/site\/?$/, "/domains")}>conecte o seu domínio</a>.</>}
                  </p>
                )}
              </div>
            </div>
          )}
        </fieldset>

        {step !== LAST && <div className="min-w-0 xl:sticky xl:top-4 xl:self-start">{preview}</div>}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t p-5">
        <Button variant="outline" disabled={step === 0 || busy} onClick={() => setStep(step - 1)}><ChevronLeft className="mr-2 size-4" />Voltar</Button>
        {step < LAST && (
          <Button disabled={busy} onClick={() => save.mutate({ nextStep: step + 1, publish: false })}>
            {save.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}Salvar e continuar<ChevronRight className="ml-2 size-4" />
          </Button>
        )}
      </footer>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{published ? "Publicar as alterações?" : "Publicar o site?"}</AlertDialogTitle>
            <AlertDialogDescription>A versão da prévia passa a ser a que os visitantes veem. Você pode editar e publicar de novo quando quiser.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continuar editando</AlertDialogCancel>
            <AlertDialogAction onClick={() => save.mutate({ nextStep: LAST, publish: true })}>Publicar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
