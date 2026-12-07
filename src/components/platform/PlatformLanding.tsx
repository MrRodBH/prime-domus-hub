import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  FileText,
  Globe,
  Home,
  KanbanSquare,
  LayoutTemplate,
  Link2,
  Megaphone,
  Network,
  Users,
  type LucideIcon,
} from "lucide-react";
import { PlatformBrand } from "@/components/brand/PlatformBrand";
import { Button } from "@/components/ui/button";
import { PLATFORM_FEATURES } from "@/lib/platform-landing";

const FEATURE_ICONS: Record<string, LucideIcon> = {
  Website: Globe,
  "Domínio próprio": Link2,
  CMS: FileText,
  "Cadastro de imóveis": Home,
  "Portais imobiliários": Network,
  CRM: KanbanSquare,
  "Gestão de leads": Users,
  "Landing pages": LayoutTemplate,
  "Campanhas e integrações de anúncios": Megaphone,
  "Insights e KPIs com IA": BarChart3,
  "Agenda e atividades": CalendarCheck,
};

export function PlatformLanding() {
  return (
    <div data-platform-brand="real-one" className="min-h-screen bg-background font-sans">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <PlatformBrand />
          <Button asChild variant="outline">
            <Link to="/auth">Entrar</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="bg-foreground text-background">
          <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-background/70">
              Plataforma para imobiliárias
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-balance md:text-6xl">
              Gestão e tecnologia com IA para a sua imobiliária
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-background/80">
              Site e domínio próprios, cadastro de imóveis, CRM, campanhas e indicadores com
              inteligência artificial — tudo em uma única plataforma.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/auth">
                  Entrar na plataforma <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/demonstracao">Ver demonstração</Link>
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="recursos" className="mx-auto max-w-6xl px-6 py-20">
          <h2 id="recursos" className="text-3xl font-bold md:text-4xl">
            Tudo o que a operação precisa
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Os recursos abaixo fazem parte da plataforma, do site público à gestão comercial.
          </p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_FEATURES.map((feature) => {
              const Icon = FEATURE_ICONS[feature.name] ?? Globe;
              return (
                <li key={feature.name} className="rounded-xl border border-border bg-card p-6">
                  <span className="flex size-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{feature.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.summary}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="border-y border-border bg-card">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">Conheça a plataforma por dentro</h2>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Veja os planos ou abra a demonstração interativa.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/planos">Escolher plano</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/demonstracao">Ver demonstração</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted-foreground">
        Real One — plataforma de gestão e tecnologia com IA para imobiliárias.
      </footer>
    </div>
  );
}
