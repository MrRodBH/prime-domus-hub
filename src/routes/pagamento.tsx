import { useState } from "react";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock } from "lucide-react";
import { PlatformBrand } from "@/components/brand/PlatformBrand";
import { Button } from "@/components/ui/button";
import { getAdhesionPaymentStatus, openAdhesionCheckout } from "@/lib/api/adhesion-payment.functions";
import { formatMonthlyPrice } from "@/lib/public-plans";

const TITLE = "Pagamento da assinatura — Real One";
const DESCRIPTION = "Acompanhe e conclua o pagamento da assinatura do Real One pelo protocolo da sua adesão.";
const PROTOCOL = /^RO-\d{8}-[A-Z0-9]{6}$/;

export const Route = createFileRoute("/pagamento")({
  validateSearch: (search: Record<string, unknown>) => ({
    protocolo: typeof search["protocolo"] === "string" ? search["protocolo"] : "",
    retorno: typeof search["retorno"] === "string" ? search["retorno"] : "",
  }),
  loaderDeps: ({ search }) => ({ protocolo: search.protocolo }),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  loader: async ({ deps }) =>
    PROTOCOL.test(deps.protocolo)
      ? getAdhesionPaymentStatus({ data: { protocol: deps.protocolo } })
      : ({ found: false } as const),
  component: PaymentPage,
  errorComponent: PaymentError,
  notFoundComponent: () => (
    <Shell>
      <p className="text-muted-foreground">Página não encontrada.</p>
    </Shell>
  ),
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div data-platform-brand="real-one" className="min-h-screen bg-background font-sans">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link to="/plataforma" aria-label="Real One — página inicial">
            <PlatformBrand />
          </Link>
          <Button asChild variant="ghost">
            <Link to="/planos">Ver planos</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-6 py-12">{children}</main>
    </div>
  );
}

function PaymentError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <h1 className="text-3xl font-bold">Pagamento</h1>
      <p className="mt-3 text-muted-foreground">Não foi possível consultar o pagamento agora.</p>
      <Button
        className="mt-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tentar novamente
      </Button>
    </Shell>
  );
}

function PaymentPage() {
  const payment = Route.useLoaderData();
  const { retorno } = Route.useSearch();
  const [error, setError] = useState<string | null>(null);
  const open = useServerFn(openAdhesionCheckout);
  const router = useRouter();
  const checkout = useMutation({
    mutationFn: (protocol: string) => open({ data: { protocol } }),
    onSuccess: (result) => {
      if (result.ok) window.location.assign(result.url);
      else if (result.paid) void router.invalidate();
      else setError(result.error);
    },
    onError: () => setError("Não foi possível abrir o pagamento agora. Tente novamente em instantes."),
  });

  if (!payment.found) {
    return (
      <Shell>
        <h1 className="text-3xl font-bold">Protocolo não encontrado</h1>
        <p className="mt-3 text-muted-foreground">
          Confira o endereço recebido ou escolha um plano para iniciar a contratação.
        </p>
        <Button asChild className="mt-6">
          <Link to="/planos">Ver planos</Link>
        </Button>
      </Shell>
    );
  }

  const price = payment.monthlyPriceCents ? `${formatMonthlyPrice(payment.monthlyPriceCents)} por mês` : null;
  const summary = (
    <dl className="mt-6 grid gap-3 border-t border-border pt-6 text-sm sm:grid-cols-3">
      <div>
        <dt className="text-muted-foreground">Protocolo</dt>
        <dd className="font-semibold">{payment.protocol}</dd>
      </div>
      <div>
        <dt className="text-muted-foreground">Plano</dt>
        <dd className="font-semibold">{payment.planName}</dd>
      </div>
      {price ? (
        <div>
          <dt className="text-muted-foreground">Assinatura</dt>
          <dd className="font-semibold">{price}</dd>
        </div>
      ) : null}
    </dl>
  );

  if (payment.status === "paid") {
    return (
      <Shell>
        <div className="rounded-2xl border border-border bg-card p-8">
          <CheckCircle2 aria-hidden="true" className="size-12 text-primary" />
          <h1 className="mt-4 text-3xl font-bold">Pagamento confirmado</h1>
          <p className="mt-3 text-muted-foreground">
            Recebemos o pagamento da sua assinatura. Enviamos para o e-mail informado no contrato a
            cópia do contrato em PDF e o link para criar sua senha de acesso. Se não encontrar a
            mensagem em alguns minutos, confira a caixa de spam e guarde o protocolo abaixo.
          </p>
          {summary}
        </div>
      </Shell>
    );
  }

  if (payment.status === "closed") {
    return (
      <Shell>
        <h1 className="text-3xl font-bold">Adesão encerrada</h1>
        <p className="mt-3 text-muted-foreground">Esta adesão não está mais disponível para pagamento.</p>
        <Button asChild className="mt-6">
          <Link to="/planos">Ver planos</Link>
        </Button>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="rounded-2xl border border-border bg-card p-8">
        <Clock aria-hidden="true" className="size-12 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-bold">Pagamento pendente</h1>
        <p className="mt-3 text-muted-foreground">
          {retorno === "sucesso"
            ? "Ainda não recebemos a confirmação do pagamento. Atualize em instantes."
            : "Seu contrato está aceito. Falta concluir o pagamento da assinatura em ambiente seguro."}
        </p>
        {summary}
        {error ? (
          <p role="alert" className="mt-6 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" disabled={checkout.isPending} onClick={() => checkout.mutate(payment.protocol)}>
            {checkout.isPending ? "Abrindo o pagamento…" : "Ir para o pagamento"}
          </Button>
          {retorno === "sucesso" ? (
            <Button size="lg" variant="outline" onClick={() => void router.invalidate()}>
              Atualizar
            </Button>
          ) : null}
        </div>
      </div>
    </Shell>
  );
}
