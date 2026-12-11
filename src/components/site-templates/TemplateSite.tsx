// The six website templates. One presentational tree, driven only by a SiteModel,
// so the public website and the builder preview always render the same thing.
import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Facebook, Instagram, Linkedin, Mail, MapPin, Menu, MessageCircle, Phone, Search, X, Youtube } from "lucide-react";
import { readableOn, type SiteTemplateId } from "@/lib/site-templates/catalog";
import type { SiteModel, SitePropertyCard } from "@/lib/site-templates/model";
import { PLATFORM_ADDRESS_BASE } from "@/lib/domains/platform-address";
import { PlatformMark } from "@/components/brand/PlatformBrand";
import defaultHero from "@/assets/hero.jpg";
import sample1 from "@/assets/property-1.jpg";
import sample2 from "@/assets/property-2.jpg";
import sample3 from "@/assets/property-3.jpg";
import sample4 from "@/assets/feature.jpg";

const SAMPLE_PROPERTIES: SitePropertyCard[] = [
  { id: "s1", slug: null, title: "Apartamento com varanda gourmet", place: "Bairro de exemplo", price: "R$ 890.000", details: ["3 quartos", "112 m²", "2 vagas"], image: sample1, badge: "Exemplo" },
  { id: "s2", slug: null, title: "Casa em condomínio fechado", place: "Bairro de exemplo", price: "R$ 1.450.000", details: ["4 quartos", "280 m²", "4 vagas"], image: sample2, badge: "Exemplo" },
  { id: "s3", slug: null, title: "Cobertura duplex com vista", place: "Bairro de exemplo", price: "Sob consulta", details: ["3 suítes", "198 m²", "3 vagas"], image: sample3, badge: "Exemplo" },
  { id: "s4", slug: null, title: "Studio próximo ao centro", place: "Bairro de exemplo", price: "R$ 420.000", details: ["1 quarto", "38 m²", "1 vaga"], image: sample4, badge: "Exemplo" },
];

const LOOK: Record<SiteTemplateId, { radius: string; button: string; headClass: string; label: string }> = {
  minimalista: { radius: "rounded-none", button: "rounded-none", headClass: "font-light tracking-tight", label: "uppercase tracking-[0.2em] text-[11px]" },
  exclusive: { radius: "rounded-none", button: "rounded-none uppercase tracking-[0.18em] text-xs", headClass: "font-normal", label: "uppercase tracking-[0.3em] text-[11px]" },
  urbano: { radius: "rounded-3xl", button: "rounded-full", headClass: "font-semibold tracking-tight", label: "text-sm font-medium" },
  busca: { radius: "rounded-lg", button: "rounded-lg", headClass: "font-bold tracking-tight", label: "text-sm font-semibold" },
  editorial: { radius: "rounded-none", button: "rounded-none", headClass: "font-medium", label: "uppercase tracking-[0.28em] text-[11px]" },
  classico: { radius: "rounded-sm", button: "rounded-sm", headClass: "font-bold", label: "text-sm font-medium" },
};

const head: CSSProperties = { fontFamily: "var(--rt-head)" };

function scopeStyle(model: SiteModel): CSSProperties {
  const c = model.colors;
  return {
    display: "contents",
    "--rt-bg": c.background, "--rt-surface": c.surface, "--rt-text": c.text, "--rt-muted": c.muted,
    "--rt-primary": c.primary, "--rt-on-primary": readableOn(c.primary),
    "--rt-accent": c.accent, "--rt-on-accent": readableOn(c.accent), "--rt-secondary": c.secondary,
    "--rt-line": `color-mix(in oklab, ${c.text} 14%, transparent)`,
    "--rt-head": `"${model.fonts.heading}", ui-serif, Georgia, serif`,
    "--rt-body": `"${model.fonts.body}", ui-sans-serif, system-ui, sans-serif`,
    fontFamily: "var(--rt-body)", color: c.text,
  } as CSSProperties;
}

/** Sets the template colours and fonts for everything inside, without adding a box. */
export function SiteScope({ model, children }: { model: SiteModel; children: ReactNode }) {
  return <div style={scopeStyle(model)} data-site-template={model.templateId}>{children}</div>;
}

function SiteLink({ model, to, className, style, children, onNavigate, label }: {
  model: SiteModel; to: string; className?: string; style?: CSSProperties; children: ReactNode; onNavigate?: () => void; label?: string;
}) {
  if (model.preview) return <a href="#" aria-label={label} className={className} style={style} onClick={(e) => e.preventDefault()}>{children}</a>;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(to)) {
    return <a href={to} aria-label={label} target={/^https?:/i.test(to) ? "_blank" : undefined} rel="noopener noreferrer" className={className} style={style} onClick={onNavigate}>{children}</a>;
  }
  return <Link to={to as never} aria-label={label} className={className} style={style} onClick={onNavigate}>{children}</Link>;
}

function whatsappUrl(model: SiteModel) {
  const digits = model.contact.whatsapp.replace(/\D/g, "");
  if (!digits) return "/contato";
  return `https://wa.me/${digits.length <= 11 ? `55${digits}` : digits}`;
}

function Brand({ model, light, className = "" }: { model: SiteModel; light?: boolean; className?: string }) {
  return (
    <SiteLink model={model} to="/" label={`${model.name} - Início`} className={`inline-flex items-center ${className}`}>
      {model.logoUrl
        ? <img src={model.logoUrl} alt={model.name} className="h-10 w-auto max-w-[200px] object-contain md:h-12" />
        : <span style={{ ...head, color: light ? "#fff" : "var(--rt-text)" }} className="text-xl font-semibold leading-tight md:text-2xl">{model.name}</span>}
    </SiteLink>
  );
}

function ContactButton({ model, className = "", style }: { model: SiteModel; className?: string; style?: CSSProperties }) {
  const look = LOOK[model.templateId];
  return (
    <SiteLink model={model} to={whatsappUrl(model)} className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold transition hover:opacity-90 ${look.button} ${className}`} style={style}>
      <MessageCircle className="size-4" aria-hidden /> Fale conosco
    </SiteLink>
  );
}

/** Header of the chosen template. `overlay` lays it over the cover photo (home of Exclusive). */
export function TemplateHeader({ model, overlay = false }: { model: SiteModel; overlay?: boolean }) {
  const [open, setOpen] = useState(false);
  const t = model.templateId;
  const look = LOOK[t];
  const onPrimary = t === "busca";
  const light = overlay || onPrimary;
  const ink = overlay ? "#ffffff" : onPrimary ? "var(--rt-on-primary)" : "var(--rt-text)";
  const navItem = `transition hover:opacity-70 ${look.label}`;
  const nav = (onNavigate?: () => void) => model.menu.map((item) => (
    <SiteLink key={item.url} model={model} to={item.url} className={navItem} style={{ color: ink }} onNavigate={onNavigate}>{item.label}</SiteLink>
  ));
  const toggle = (
    <button type="button" className="p-2 lg:hidden" style={{ color: ink }} aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      {open ? <X className="size-6" /> : <Menu className="size-6" />}
    </button>
  );
  const drawer = open && (
    <nav className="border-t border-(--rt-line) bg-(--rt-bg) px-6 py-4 lg:hidden" aria-label="Menu">
      <div className="flex flex-col gap-4">
        {model.menu.map((item) => (
          <SiteLink key={item.url} model={model} to={item.url} className={navItem} style={{ color: "var(--rt-text)" }} onNavigate={() => setOpen(false)}>{item.label}</SiteLink>
        ))}
        <ContactButton model={model} style={{ background: "var(--rt-primary)", color: "var(--rt-on-primary)" }} />
      </div>
    </nav>
  );

  if (t === "editorial") {
    return (
      <header className="relative z-40 border-b border-(--rt-line) bg-(--rt-bg)">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:justify-center lg:py-7">
          <Brand model={model} />
          {toggle}
        </div>
        <nav className="hidden justify-center gap-10 border-t border-(--rt-line) py-4 lg:flex" aria-label="Menu">{nav()}</nav>
        {drawer}
      </header>
    );
  }

  const bar = (
    <div className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 ${t === "urbano" ? "h-16" : "h-20"}`}>
      <Brand model={model} light={light} />
      <nav className="hidden items-center gap-8 lg:flex" aria-label="Menu">{nav()}</nav>
      <div className="flex items-center gap-2">
        <span className="hidden sm:block"><ContactButton model={model}
          style={overlay
            ? { border: "1px solid var(--rt-accent)", color: "var(--rt-accent)" }
            : onPrimary ? { background: "var(--rt-accent)", color: "var(--rt-on-accent)" }
            : t === "minimalista" ? { border: "1px solid var(--rt-text)", color: "var(--rt-text)" }
            : { background: "var(--rt-primary)", color: "var(--rt-on-primary)" }} /></span>
        {toggle}
      </div>
    </div>
  );

  if (t === "urbano") {
    return (
      <header className="sticky top-0 z-40 bg-(--rt-bg) px-3 pt-3">
        <div className="mx-auto max-w-7xl rounded-full border border-(--rt-line) bg-(--rt-bg) shadow-sm">{bar}</div>
        {drawer}
      </header>
    );
  }
  if (t === "classico") {
    const c = model.contact;
    return (
      <header className="relative z-40 bg-(--rt-bg)">
        <div className="bg-(--rt-primary) text-(--rt-on-primary)">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-6 py-2 text-xs">
            <span className="flex flex-wrap gap-x-5 gap-y-1">
              {c.phone && <span className="inline-flex items-center gap-1.5"><Phone className="size-3.5" aria-hidden />{c.phone}</span>}
              {c.email && <span className="inline-flex items-center gap-1.5"><Mail className="size-3.5" aria-hidden />{c.email}</span>}
              {!c.phone && !c.email && <span>{model.name}</span>}
            </span>
            {model.creci && <span>CRECI {model.creci}</span>}
          </div>
        </div>
        <div className="border-b border-(--rt-line)">{bar}</div>
        {drawer}
      </header>
    );
  }
  return (
    <header
      className={overlay ? "absolute inset-x-0 top-0 z-40" : `sticky top-0 z-40 ${onPrimary ? "bg-(--rt-primary)" : "border-b border-(--rt-line) bg-(--rt-bg)"}`}
    >
      {bar}
      {drawer}
    </header>
  );
}

function SearchBox({ model, className = "" }: { model: SiteModel; className?: string }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const look = LOOK[model.templateId];
  function submit(e: FormEvent) {
    e.preventDefault();
    if (model.preview) return;
    void navigate({ to: "/imoveis", search: (term.trim() ? { busca: term.trim() } : {}) as never });
  }
  return (
    <form onSubmit={submit} className={`flex w-full flex-col gap-2 bg-white p-2 shadow-xl sm:flex-row ${look.button === "rounded-full" ? "rounded-3xl sm:rounded-full" : look.radius} ${className}`} role="search">
      <label className="flex flex-1 items-center gap-3 px-4 py-2 text-left">
        <Search className="size-5 shrink-0 text-neutral-400" aria-hidden />
        <span className="sr-only">Buscar imóveis</span>
        <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Bairro, cidade ou código do imóvel"
          className="w-full min-w-0 bg-transparent text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-hidden" />
      </label>
      <button type="submit" className={`px-7 py-3 text-sm font-semibold transition hover:opacity-90 ${look.button}`} style={{ background: "var(--rt-accent)", color: "var(--rt-on-accent)" }}>
        Buscar
      </button>
    </form>
  );
}

function PrimaryCta({ model, inverse }: { model: SiteModel; inverse?: boolean }) {
  const look = LOOK[model.templateId];
  return (
    <SiteLink model={model} to="/imoveis" className={`inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold transition hover:opacity-90 ${look.button}`}
      style={inverse ? { background: "var(--rt-accent)", color: "var(--rt-on-accent)" } : { background: "var(--rt-primary)", color: "var(--rt-on-primary)" }}>
      {model.hero.cta} <ArrowRight className="size-4" aria-hidden />
    </SiteLink>
  );
}

function Hero({ model }: { model: SiteModel }) {
  const t = model.templateId;
  const look = LOOK[t];
  const h = model.hero;
  const image = h.imageUrl || defaultHero;
  const eyebrow = h.eyebrow && <p className={`mb-5 ${look.label}`} style={{ color: "var(--rt-accent)" }}>{h.eyebrow}</p>;

  if (t === "minimalista") {
    return (
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 lg:grid-cols-2 lg:gap-20 lg:py-24">
        <div>
          {eyebrow}
          <h1 style={head} className={`text-4xl leading-[1.08] text-balance md:text-6xl ${look.headClass}`}>{h.title}</h1>
          {h.subtitle && <p className="mt-6 max-w-lg text-lg text-(--rt-muted)">{h.subtitle}</p>}
          <div className="mt-9"><PrimaryCta model={model} /></div>
        </div>
        <img src={image} alt="" className="aspect-[4/5] w-full object-cover lg:aspect-[4/5]" />
      </section>
    );
  }
  if (t === "exclusive") {
    return (
      <section className="relative flex min-h-[92vh] items-center justify-center overflow-hidden px-6 py-32 text-center">
        <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-black/70 via-black/45 to-black/80" />
        <div className="relative max-w-4xl text-white">
          <span className="mx-auto mb-8 block h-px w-16" style={{ background: "var(--rt-accent)" }} />
          {eyebrow}
          <h1 style={head} className={`text-5xl leading-[1.05] text-balance md:text-7xl ${look.headClass}`}>{h.title}</h1>
          {h.subtitle && <p className="mx-auto mt-7 max-w-2xl text-lg text-white/80">{h.subtitle}</p>}
          <SiteLink model={model} to="/imoveis" className={`mt-10 inline-flex items-center gap-3 px-9 py-4 transition hover:bg-white/10 ${look.button}`} style={{ border: "1px solid var(--rt-accent)", color: "var(--rt-accent)" }}>
            {h.cta} <ArrowRight className="size-4" aria-hidden />
          </SiteLink>
        </div>
      </section>
    );
  }
  if (t === "urbano") {
    return (
      <section className="mx-auto max-w-7xl px-3 pt-4 pb-10">
        <div className="relative flex min-h-[560px] items-end overflow-hidden rounded-3xl p-6 md:p-12">
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />
          <div className="relative max-w-2xl text-white">
            {h.eyebrow && <p className="mb-4 inline-flex rounded-full px-4 py-1.5 text-xs font-semibold" style={{ background: "var(--rt-accent)", color: "var(--rt-on-accent)" }}>{h.eyebrow}</p>}
            <h1 style={head} className={`text-4xl leading-[1.08] text-balance md:text-6xl ${look.headClass}`}>{h.title}</h1>
            {h.subtitle && <p className="mt-4 text-lg text-white/85">{h.subtitle}</p>}
            <div className="mt-7"><PrimaryCta model={model} inverse /></div>
          </div>
        </div>
        <SearchBox model={model} className="relative mx-auto -mt-7 max-w-3xl" />
      </section>
    );
  }
  if (t === "busca") {
    return (
      <section className="relative overflow-hidden px-6 py-20 text-center md:py-28">
        <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0" style={{ background: "color-mix(in oklab, var(--rt-primary) 84%, transparent)" }} />
        <div className="relative mx-auto max-w-3xl text-(--rt-on-primary)">
          {eyebrow}
          <h1 style={head} className={`text-4xl leading-tight text-balance md:text-5xl ${look.headClass}`}>{h.title}</h1>
          {h.subtitle && <p className="mx-auto mt-4 max-w-2xl text-lg opacity-85">{h.subtitle}</p>}
          <SearchBox model={model} className="mt-9" />
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
            {["Apartamentos", "Casas", "Coberturas", "Terrenos"].map((kind) => (
              <SiteLink key={kind} model={model} to="/imoveis" className="rounded-full border border-current/40 px-4 py-1.5 transition hover:bg-white/10">{kind}</SiteLink>
            ))}
          </div>
        </div>
      </section>
    );
  }
  if (t === "editorial") {
    return (
      <section className="mx-auto max-w-7xl px-6 pt-14 pb-10 text-center md:pt-20">
        {eyebrow}
        <h1 style={head} className={`mx-auto max-w-5xl text-5xl leading-[1.02] text-balance md:text-8xl ${look.headClass}`}>{h.title}</h1>
        {h.subtitle && <p className="mx-auto mt-6 max-w-2xl text-lg text-(--rt-muted)">{h.subtitle}</p>}
        <SiteLink model={model} to="/imoveis" className={`mt-8 inline-flex items-center gap-2 border-b border-current pb-1 ${look.label}`}>
          {h.cta} <ArrowRight className="size-4" aria-hidden />
        </SiteLink>
        <img src={image} alt="" className="mt-12 aspect-[4/3] w-full object-cover md:aspect-[21/9]" />
      </section>
    );
  }
  return (
    <section className="relative flex min-h-[560px] items-center overflow-hidden px-6 py-16">
      <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-black/25" />
      <div className="relative mx-auto w-full max-w-7xl">
        <div className="max-w-xl rounded-sm border-t-4 bg-(--rt-bg) p-8 shadow-2xl md:p-10" style={{ borderTopColor: "var(--rt-accent)" }}>
          {eyebrow}
          <h1 style={head} className={`text-3xl leading-tight text-balance md:text-[2.6rem] ${look.headClass}`}>{h.title}</h1>
          {h.subtitle && <p className="mt-4 text-(--rt-muted)">{h.subtitle}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <PrimaryCta model={model} />
            <ContactButton model={model} className="py-3.5" style={{ border: "1px solid var(--rt-line)", color: "var(--rt-text)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PropertyCard({ model, item, large }: { model: SiteModel; item: SitePropertyCard; large?: boolean }) {
  const t = model.templateId;
  const look = LOOK[t];
  const to = item.slug ? `/imovel/${item.slug}` : "/imoveis";
  const badge = item.badge && (
    <span className={`absolute top-3 left-3 px-3 py-1 text-[11px] font-semibold ${t === "urbano" ? "rounded-full" : ""}`} style={{ background: "var(--rt-accent)", color: "var(--rt-on-accent)" }}>{item.badge}</span>
  );
  const photo = (ratio: string) => item.image
    ? <img src={item.image} alt={item.title} loading="lazy" className={`${ratio} w-full object-cover transition duration-500 group-hover:scale-[1.03]`} />
    : <div className={`${ratio} flex w-full items-center justify-center bg-(--rt-surface) text-sm text-(--rt-muted)`}>Sem foto</div>;
  const place = item.place && <p className="flex items-center gap-1.5 text-xs text-(--rt-muted)"><MapPin className="size-3.5" aria-hidden />{item.place}</p>;
  const details = item.details.length > 0 && <p className="text-sm text-(--rt-muted)">{item.details.join(" · ")}</p>;

  if (t === "exclusive") {
    return (
      <SiteLink model={model} to={to} className="group relative block overflow-hidden">
        {photo("aspect-[3/4]")}{badge}
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent p-6 pt-20 text-white">
          <p className="text-[11px] uppercase tracking-[0.25em] text-white/70">{item.place}</p>
          <h3 style={head} className="mt-2 text-2xl leading-snug">{item.title}</h3>
          <p className="mt-3 text-sm" style={{ color: "var(--rt-accent)" }}>{item.price}</p>
        </div>
      </SiteLink>
    );
  }
  if (t === "classico" || t === "busca" || t === "urbano") {
    const frame = t === "urbano" ? "rounded-2xl shadow-md" : `${look.radius} border border-(--rt-line)`;
    return (
      <SiteLink model={model} to={to} className={`group flex flex-col overflow-hidden bg-(--rt-bg) transition hover:shadow-lg ${frame}`}>
        <div className="relative overflow-hidden">{photo("aspect-[4/3]")}{badge}</div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          {t === "busca" && <p className="text-xl font-bold" style={{ color: "var(--rt-primary)" }}>{item.price}</p>}
          <h3 style={head} className="text-lg leading-snug font-semibold">{item.title}</h3>
          {place}{details}
          {t === "urbano" && <p className="mt-auto pt-2 text-lg font-semibold" style={{ color: "var(--rt-primary)" }}>{item.price}</p>}
        </div>
        {t === "classico" && <p className="bg-(--rt-primary) px-5 py-3 text-sm font-semibold text-(--rt-on-primary)">{item.price}</p>}
      </SiteLink>
    );
  }
  return (
    <SiteLink model={model} to={to} className="group block">
      <div className="relative overflow-hidden">{photo(large ? "aspect-[16/11]" : "aspect-[4/3]")}{badge}</div>
      <div className={`mt-5 space-y-2 ${t === "minimalista" ? "border-t border-(--rt-line) pt-4" : ""}`}>
        {place}
        <h3 style={head} className={`leading-snug ${large ? "text-3xl md:text-4xl" : "text-xl md:text-2xl"} ${look.headClass}`}>{item.title}</h3>
        {details}
        <p className="text-sm font-medium" style={{ color: "var(--rt-accent)" }}>{item.price}</p>
      </div>
    </SiteLink>
  );
}

function Featured({ model }: { model: SiteModel }) {
  const t = model.templateId;
  const look = LOOK[t];
  const items = model.properties.length > 0 ? model.properties : model.preview ? SAMPLE_PROPERTIES : [];
  const limit = t === "busca" ? 4 : 3;
  const shown = items.slice(0, limit);
  const centered = t === "exclusive" || t === "editorial";
  return (
    <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
      <div className={`mb-10 flex gap-4 ${centered ? "flex-col items-center text-center" : "flex-wrap items-end justify-between"}`}>
        <div>
          <p className={`mb-3 ${look.label}`} style={{ color: "var(--rt-accent)" }}>Destaques</p>
          <h2 style={head} className={`text-3xl md:text-4xl ${look.headClass}`}>Imóveis em destaque</h2>
        </div>
        <SiteLink model={model} to="/imoveis" className={`inline-flex items-center gap-2 border-b border-current pb-1 ${look.label}`}>Ver todos os imóveis <ArrowRight className="size-4" aria-hidden /></SiteLink>
      </div>
      {shown.length === 0 ? (
        <div className={`border border-dashed border-(--rt-line) bg-(--rt-surface) px-6 py-14 text-center ${look.radius}`}>
          <p style={head} className="text-xl">Novos imóveis em breve</p>
          <p className="mt-2 text-(--rt-muted)">Estamos preparando nossa seleção. Fale com a nossa equipe para receber as opções disponíveis.</p>
        </div>
      ) : t === "editorial" ? (
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2"><PropertyCard model={model} item={shown[0]} large /></div>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1">{shown.slice(1).map((item) => <PropertyCard key={item.id} model={model} item={item} />)}</div>
        </div>
      ) : (
        <div className={`grid gap-7 sm:grid-cols-2 ${t === "busca" ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {shown.map((item) => <PropertyCard key={item.id} model={model} item={item} />)}
        </div>
      )}
    </section>
  );
}

function About({ model }: { model: SiteModel }) {
  const look = LOOK[model.templateId];
  const text = model.about || (model.preview ? "Aqui aparece a apresentação da sua imobiliária. Conte em poucas linhas quem vocês são e como atendem seus clientes." : "");
  if (!text) return null;
  return (
    <section className="bg-(--rt-surface)">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-[1fr_1.4fr] md:gap-16 md:py-20">
        <div>
          <p className={`mb-3 ${look.label}`} style={{ color: "var(--rt-accent)" }}>Quem somos</p>
          <h2 style={head} className={`text-3xl md:text-4xl ${look.headClass}`}>{model.name}</h2>
        </div>
        <div>
          <p className="text-lg leading-relaxed whitespace-pre-line text-(--rt-muted)">{text}</p>
          {model.creci && <p className="mt-5 text-sm text-(--rt-muted)">CRECI {model.creci}</p>}
        </div>
      </div>
    </section>
  );
}

function ContactBand({ model }: { model: SiteModel }) {
  const look = LOOK[model.templateId];
  return (
    <section className="bg-(--rt-primary) text-(--rt-on-primary)">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-14 md:flex-row md:items-center">
        <div>
          <h2 style={head} className={`text-3xl ${look.headClass}`}>Vamos encontrar o seu próximo imóvel?</h2>
          <p className="mt-2 opacity-80">Converse com a nossa equipe e receba opções selecionadas para você.</p>
        </div>
        <ContactButton model={model} className="px-7 py-3.5" style={{ background: "var(--rt-accent)", color: "var(--rt-on-accent)" }} />
      </div>
    </section>
  );
}

/** Footer of the chosen template. */
export function TemplateFooter({ model }: { model: SiteModel }) {
  const c = model.contact;
  const look = LOOK[model.templateId];
  const socials = [
    { url: c.instagram, label: "Instagram", Icon: Instagram }, { url: c.facebook, label: "Facebook", Icon: Facebook },
    { url: c.linkedin, label: "LinkedIn", Icon: Linkedin }, { url: c.youtube, label: "YouTube", Icon: Youtube },
  ].filter((s) => s.url);
  const title = `mb-4 ${look.label}`;
  return (
    <footer className="border-t border-(--rt-line) bg-(--rt-surface) text-(--rt-text)">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <Brand model={model} />
          {model.about && <p className="mt-4 line-clamp-4 max-w-sm text-sm text-(--rt-muted)">{model.about}</p>}
          {socials.length > 0 && (
            <div className="mt-5 flex gap-2">
              {socials.map(({ url, label, Icon }) => (
                <SiteLink key={label} model={model} to={url} label={label} className="grid size-9 place-items-center rounded-full border border-(--rt-line) transition hover:opacity-70"><Icon className="size-4" aria-hidden /></SiteLink>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className={title} style={{ color: "var(--rt-accent)" }}>Navegação</h3>
          <ul className="space-y-2.5 text-sm">
            {model.menu.map((item) => <li key={item.url}><SiteLink model={model} to={item.url} className="transition hover:opacity-70">{item.label}</SiteLink></li>)}
          </ul>
        </div>
        <div>
          <h3 className={title} style={{ color: "var(--rt-accent)" }}>Contato</h3>
          <ul className="space-y-2.5 text-sm text-(--rt-muted)">
            {c.phone && <li className="flex gap-2"><Phone className="mt-0.5 size-4 shrink-0" aria-hidden />{c.phone}</li>}
            {c.whatsapp && <li className="flex gap-2"><MessageCircle className="mt-0.5 size-4 shrink-0" aria-hidden />{c.whatsapp}</li>}
            {c.email && <li className="flex gap-2 break-all"><Mail className="mt-0.5 size-4 shrink-0" aria-hidden />{c.email}</li>}
            {(c.address || c.city) && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /><span>{[c.address, c.city].filter(Boolean).join(" · ")}</span></li>}
            {model.preview && !c.phone && !c.whatsapp && !c.email && !c.address && <li>Seus contatos aparecem aqui.</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-(--rt-line)">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-xs text-(--rt-muted)">
          <span>© {new Date().getFullYear()} {model.name}{model.creci ? ` · CRECI ${model.creci}` : ""}</span>
          <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <SiteLink model={model} to={`https://${PLATFORM_ADDRESS_BASE}`} label="Tecnologia Real One" className="inline-flex items-center gap-1.5 transition hover:opacity-70">
              <span>Tecnologia</span><PlatformMark className="size-4" /><span className="font-semibold">Real One</span>
            </SiteLink>
            <SiteLink model={model} to="/auth" className="transition hover:opacity-70">Acesso da equipe</SiteLink>
          </span>
        </div>
      </div>
    </footer>
  );
}

/** Home page of the chosen template. */
export function TemplateHome({ model }: { model: SiteModel }) {
  return (
    <SiteScope model={model}>
      <div className="relative min-h-screen bg-(--rt-bg) text-(--rt-text)" style={{ fontFamily: "var(--rt-body)" }}>
        <TemplateHeader model={model} overlay={model.templateId === "exclusive"} />
        <main>
          <Hero model={model} />
          <Featured model={model} />
          <About model={model} />
          <ContactBand model={model} />
        </main>
        <TemplateFooter model={model} />
      </div>
    </SiteScope>
  );
}
