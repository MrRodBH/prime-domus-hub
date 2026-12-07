import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { PlatformBrand } from "@/components/brand/PlatformBrand";
import { Button } from "@/components/ui/button";
import { PLATFORM_PUBLIC_ORIGIN } from "@/lib/platform-landing";
import { formatMonthlyPrice, PLANS_PATH, type PublicPlan } from "@/lib/public-plans";
import { publicPlansQuery } from "@/lib/public-plans-query";
import { PlatformFaq } from "@/components/platform/PlatformFaq";

const TITLE = "Planos Real One — Plataforma com IA para Imobiliárias";
const DESCRIPTION =
  "Conheça os planos do Real One: site e domínio próprios, cadastro de imóveis, CRM, campanhas e indicadores com IA para a sua imobiliária.";
const PAGE_URL = `${PLATFORM_PUBLIC_ORIGIN}${PLANS_PATH}`;


export const Route = createFileRoute("/planos")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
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
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPlansQuery),
  component: PlansPage,
  errorComponent: PlansError,
  notFoundComponent: () => <PlansShell><p className="text-muted-foreground">Página não encontrada.</p></PlansShell>,
});

function PlansShell({ children }: { children: React.ReactNode }) {
  return (
    <div data-platform-brand="real-one" className="min-h-screen bg-background font-sans">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link to="/plataforma" aria-label="Real One — página inicial">
            <PlatformBrand />
          </Link>
          <div className="flex gap-2">
            <Button asChild variant="ghost">
              <Link to="/demonstracao">Ver demonstração</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/auth">Entrar</Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-16">{children}</main>
      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted-foreground">
        Real One — plataforma de gestão e tecnologia com IA para imobiliárias.
      </footer>
    </div>
  );
}

function PlansError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <PlansShell>
      <h1 className="text-3xl font-bold">Planos</h1>
      <p className="mt-3 text-muted-foreground">Não foi possível carregar os planos agora.</p>
      <Button
        className="mt-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tentar novamente
      </Button>
    </PlansShell>
  );
}

function PlansPage() {
  const { data: plans } = useSuspenseQuery(publicPlansQuery);
  return (
    <PlansShell>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Planos
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight text-balance md:text-5xl">
        Escolha o plano da sua imobiliária
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        Todos os planos incluem os recursos da plataforma. O que muda é o tamanho da operação.
      </p>
      {plans.length === 0 ? (
        <p className="mt-12 rounded-xl border border-border bg-card p-8 text-muted-foreground">
          Os planos estão sendo atualizados. Volte em instantes.
        </p>
      ) : (
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <PlanCard key={plan.code} plan={plan} />
          ))}
        </ul>
      )}
      <PlatformFaq />
    </PlansShell>
  );
}

function PlanCard({ plan }: { plan: PublicPlan }) {
  const limits = [
    plan.userLimit ? `Até ${plan.userLimit} usuários` : null,
    plan.propertyLimit ? `Até ${plan.propertyLimit} imóveis` : null,
    plan.photoLimit ? `Até ${plan.photoLimit} fotos por imóvel` : null,
    plan.videoPolicy,
  ].filter((item): item is string => Boolean(item));
  return (
    <li className="flex flex-col rounded-2xl border border-border bg-card p-7">
      <h2 className="text-2xl font-bold">{plan.name}</h2>
      {plan.description ? (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{plan.description}</p>
      ) : null}
      {plan.monthlyPriceCents ? (
        <p className="mt-6">
          <span className="text-4xl font-bold">{formatMonthlyPrice(plan.monthlyPriceCents)}</span>
          <span className="text-sm text-muted-foreground"> /mês</span>
        </p>
      ) : null}
      <ul className="mt-6 space-y-2 border-t border-border pt-6 text-sm font-medium">
        {limits.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {plan.features.length > 0 ? (
        <ul className="mt-6 flex-1 space-y-2 text-sm text-muted-foreground">
          {plan.features.map((feature) => (
            <li key={feature} className="flex gap-2">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-foreground" />
              {feature}
            </li>
          ))}
        </ul>
      ) : null}
      <Button asChild className="mt-8 w-full">
        <Link to="/contratar" search={{ plano: plan.code }}>
          Contratar {plan.name}
        </Link>
      </Button>
    </li>
  );
}
