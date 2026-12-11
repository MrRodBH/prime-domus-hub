import { useEffect, useRef, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PlatformBrand, PlatformSignature } from "@/components/brand/PlatformBrand";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CONTRACT_VERSION, renderContract } from "@/lib/adhesion/contract";
import { siteAddressOffer } from "@/lib/plan-site-address";
import {
  BRAZILIAN_STATES,
  formatCep,
  formatCnpj,
  formatCpf,
  formatPhone,
} from "@/lib/adhesion/documents";
import { adhesionSchema, type AdhesionField, type AdhesionInput } from "@/lib/adhesion/schema";
import { submitAdhesion } from "@/lib/api/adhesion.functions";
import { formatMonthlyPrice, type PublicPlan } from "@/lib/public-plans";
import { publicPlansQuery } from "@/lib/public-plans-query";
import { lookupPostalCode } from "@/components/demo/interactive/postal-lookup";
import { onlyDigits } from "@/lib/adhesion/documents";

const TITLE = "Contratar o Real One — Termo de adesão";
const DESCRIPTION =
  "Preencha os dados da sua imobiliária ou do corretor, leia o contrato de licença do Real One e registre o aceite do plano escolhido.";

export const Route = createFileRoute("/contratar")({
  validateSearch: (search: Record<string, unknown>) => ({
    plano: typeof search["plano"] === "string" ? search["plano"] : "",
  }),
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
  loader: ({ context }) => context.queryClient.ensureQueryData(publicPlansQuery),
  component: AdhesionPage,
  errorComponent: AdhesionError,
  notFoundComponent: () => (
    <Shell>
      <p className="text-muted-foreground">Página não encontrada.</p>
    </Shell>
  ),
});

type FormValues = Omit<AdhesionInput, "accepted" | "planCode" | "contractVersion" | "creciUf" | "state"> & {
  creciUf: string;
  state: string;
};
type Errors = Partial<Record<AdhesionField, string>>;

const EMPTY: FormValues = {
  personType: "pj",
  legalName: "",
  tradeName: "",
  document: "",
  creci: "",
  creciUf: "",
  responsibleName: "",
  responsibleCpf: "",
  email: "",
  whatsapp: "",
  cep: "",
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  state: "",
};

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
      <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>
      <footer className="mx-auto max-w-6xl px-6 py-10 text-sm text-muted-foreground">
        <PlatformSignature />
      </footer>
    </div>
  );
}

function AdhesionError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Shell>
      <h1 className="text-3xl font-bold">Contratação</h1>
      <p className="mt-3 text-muted-foreground">Não foi possível carregar a contratação agora.</p>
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

function AdhesionPage() {
  const { plano } = Route.useSearch();
  const { data: plans } = useSuspenseQuery(publicPlansQuery);
  const plan = plans.find((item) => item.code === plano);
  if (!plan) {
    return (
      <Shell>
        <h1 className="text-3xl font-bold">Escolha um plano para contratar</h1>
        <p className="mt-3 text-muted-foreground">
          O plano informado não está disponível. Veja os planos ativos e escolha o da sua imobiliária.
        </p>
        <Button asChild className="mt-6">
          <Link to="/planos">Ver planos</Link>
        </Button>
      </Shell>
    );
  }
  return (
    <Shell>
      <AdhesionForm plan={plan} />
    </Shell>
  );
}

function PlanSummary({ plan }: { plan: PublicPlan }) {
  const limits = [
    plan.userLimit ? `Até ${plan.userLimit} usuários` : null,
    plan.propertyLimit ? `Até ${plan.propertyLimit} imóveis` : null,
    plan.photoLimit ? `Até ${plan.photoLimit} fotos por imóvel` : null,
    plan.videoPolicy,
  ].filter((item): item is string => Boolean(item));
  const address = siteAddressOffer(plan);
  return (
    <aside className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Plano escolhido
      </p>
      <h2 className="mt-2 text-2xl font-bold">{plan.name}</h2>
      {plan.monthlyPriceCents ? (
        <p className="mt-3">
          <span className="text-3xl font-bold">{formatMonthlyPrice(plan.monthlyPriceCents)}</span>
          <span className="text-sm text-muted-foreground"> /mês</span>
        </p>
      ) : null}
      <ul className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
        {limits.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-5 border-t border-border pt-5 text-sm">
        <p className="font-semibold">Endereço do site</p>
        <p className="mt-2 [overflow-wrap:anywhere]">{address.ready}</p>
        <p className={`mt-2 [overflow-wrap:anywhere] ${address.ownDomainIncluded ? "" : "text-muted-foreground"}`}>
          {address.ownDomain}
        </p>
      </div>
      <Button asChild variant="link" className="mt-4 h-auto p-0">
        <Link to="/planos">Trocar de plano</Link>
      </Button>
    </aside>
  );
}

function Field({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <Label htmlFor={id}>{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-erro`} className="mt-1 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50";

function AdhesionForm({ plan }: { plan: PublicPlan }) {
  const [values, setValues] = useState<FormValues>(EMPTY);
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [cepStatus, setCepStatus] = useState<{ loading: boolean; message: string }>({ loading: false, message: "" });
  const valuesRef = useRef(values);
  valuesRef.current = values;
  useEffect(() => {
    const cep = onlyDigits(values.cep);
    if (cep.length !== 8) {
      setCepStatus({ loading: false, message: "" });
      return;
    }
    const controller = new AbortController();
    const before = valuesRef.current;
    setCepStatus({ loading: true, message: "Consultando CEP…" });
    const timer = setTimeout(() => {
      void lookupPostalCode(cep, controller.signal).then((address) => {
        if (controller.signal.aborted) return;
        setValues((current) => {
          if (onlyDigits(current.cep) !== cep) return current;
          // Do not overwrite edits made while the lookup was in flight.
          return {
            ...current,
            street: current.street === before.street ? address.street : current.street,
            district: current.district === before.district ? address.district : current.district,
            city: current.city === before.city ? address.city : current.city,
            state: current.state === before.state ? address.region : current.state,
          };
        });
        setAccepted(false);
        setCepStatus({ loading: false, message: address.street ? "Endereço encontrado. Confira o número e o complemento." : "CEP encontrado. Informe o logradouro, bairro e número." });
      }).catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setCepStatus({ loading: false, message: error instanceof Error ? error.message : "Consulta indisponível. Preencha o endereço manualmente." });
      });
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [values.cep]);
  const navigate = useNavigate();
  const submit = useServerFn(submitAdhesion);
  const mutation = useMutation({
    mutationFn: (input: AdhesionInput) => submit({ data: input }),
    onSuccess: (result) => {
      if (result.ok) {
        // The payment page is hosted by the provider; without it, the visitor retries from /pagamento.
        if (result.checkoutUrl) window.location.assign(result.checkoutUrl);
        else void navigate({ to: "/pagamento", search: { protocolo: result.protocol, retorno: "" } });
      } else {
        setServerError(result.error);
      }
    },
    onError: () => setServerError("Não foi possível registrar a adesão agora. Tente novamente."),
  });

  const set = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setAccepted(false);
    setErrors((current) => ({ ...current, [field]: undefined }) as Errors);
  };
  const isCompany = values.personType === "pj";
  const contract = renderContract(
    {
      ...values,
      creciUf: (values.creciUf || "__") as AdhesionInput["creciUf"],
      state: (values.state || "__") as AdhesionInput["state"],
    },
    plan,
  );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (cepStatus.loading) return;
    setServerError(null);
    const parsed = adhesionSchema.safeParse({
      ...values,
      planCode: plan.code,
      contractVersion: CONTRACT_VERSION,
      accepted,
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as AdhesionField | undefined;
        if (field && !next[field]) next[field] = issue.message;
      }
      setErrors(next);
      const first = parsed.error.issues[0]?.path[0];
      if (typeof first === "string") document.getElementById(first)?.focus();
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  const input = (
    field: keyof FormValues,
    props: React.ComponentProps<typeof Input> = {},
    format?: (value: string) => string,
  ) => (
    <Input
      id={field}
      name={field}
      value={values[field]}
      aria-invalid={Boolean(errors[field])}
      aria-describedby={errors[field] ? `${field}-erro` : undefined}
      onChange={(event) => set(field, format ? format(event.target.value) : event.target.value)}
      {...props}
    />
  );
  const states = (field: "creciUf" | "state") => (
    <select
      id={field}
      name={field}
      className={selectClass}
      value={values[field]}
      aria-invalid={Boolean(errors[field])}
      onChange={(event) => set(field, event.target.value)}
    >
      <option value="">UF</option>
      {BRAZILIAN_STATES.map((uf) => (
        <option key={uf} value={uf}>
          {uf}
        </option>
      ))}
    </select>
  );

  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Contratação
      </p>
      <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-balance md:text-4xl">
        Dados do contratante e termo de adesão
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Preencha os dados, leia o contrato e registre o aceite para seguir ao pagamento. O contrato
        é montado com as informações que você digitar.
      </p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <form onSubmit={onSubmit} noValidate className="space-y-10">
          <section>
            <h2 className="text-lg font-semibold">1. Quem contrata</h2>
            <div role="radiogroup" aria-label="Tipo de contratante" className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
              {(
                [
                  ["pj", "Empresa (CNPJ)"],
                  ["pf", "Corretor (CPF)"],
                ] as const
              ).map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={values.personType === type}
                  onClick={() => {
                    setValues((current) => ({ ...current, personType: type, document: "" }));
                    setErrors({});
                  }}
                  className={`rounded-md border px-4 py-2.5 text-sm font-medium ${
                    values.personType === type
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Field
                id="legalName"
                label={isCompany ? "Razão social" : "Nome completo"}
                error={errors.legalName}
                className={isCompany ? "" : "sm:col-span-2"}
              >
                {input("legalName", { autoComplete: isCompany ? "organization" : "name", maxLength: 160 })}
              </Field>
              {isCompany ? (
                <Field id="tradeName" label="Nome fantasia (opcional)" error={errors.tradeName}>
                  {input("tradeName", { maxLength: 160 })}
                </Field>
              ) : null}
              <Field id="document" label={isCompany ? "CNPJ" : "CPF"} error={errors.document}>
                {input(
                  "document",
                  isCompany ? { placeholder: "00.000.000/0000-00" } : { placeholder: "000.000.000-00", inputMode: "numeric" },
                  isCompany ? formatCnpj : formatCpf,
                )}
              </Field>
              <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-3">
                <Field id="creci" label={isCompany ? "CRECI jurídico" : "CRECI"} error={errors.creci}>
                  {input("creci", { maxLength: 20 })}
                </Field>
                <Field id="creciUf" label="Região" error={errors.creciUf}>
                  {states("creciUf")}
                </Field>
              </div>
              {isCompany ? (
                <>
                  <Field id="responsibleName" label="Responsável legal" error={errors.responsibleName}>
                    {input("responsibleName", { autoComplete: "name", maxLength: 160 })}
                  </Field>
                  <Field id="responsibleCpf" label="CPF do responsável" error={errors.responsibleCpf}>
                    {input("responsibleCpf", { placeholder: "000.000.000-00", inputMode: "numeric" }, formatCpf)}
                  </Field>
                </>
              ) : null}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold">2. Contato</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field id="email" label="E-mail" error={errors.email}>
                {input("email", { type: "email", autoComplete: "email", maxLength: 255 })}
              </Field>
              <Field id="whatsapp" label="WhatsApp" error={errors.whatsapp}>
                {input("whatsapp", { type: "tel", autoComplete: "tel", placeholder: "(00) 00000-0000" }, formatPhone)}
              </Field>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold">3. Endereço</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-6">
              <Field id="cep" label="CEP" error={errors.cep} className="sm:col-span-2">
                {input("cep", { inputMode: "numeric", autoComplete: "postal-code", placeholder: "00000-000", maxLength: 9 }, formatCep)}
              </Field>
              <Field id="street" label="Endereço" error={errors.street} className="sm:col-span-4">
                {input("street", { autoComplete: "address-line1", maxLength: 160 })}
              </Field>
              <Field id="number" label="Número" error={errors.number} className="sm:col-span-2">
                {input("number", { maxLength: 20 })}
              </Field>
              <Field id="complement" label="Complemento (opcional)" error={errors.complement} className="sm:col-span-4">
                {input("complement", { autoComplete: "address-line2", maxLength: 80 })}
              </Field>
              <Field id="district" label="Bairro" error={errors.district} className="sm:col-span-2">
                {input("district", { maxLength: 100 })}
              </Field>
              <Field id="city" label="Cidade" error={errors.city} className="sm:col-span-3">
                {input("city", { autoComplete: "address-level2", maxLength: 100 })}
              </Field>
              <Field id="state" label="UF" error={errors.state} className="sm:col-span-1">
                {states("state")}
              </Field>
            </div>
            <p role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">{cepStatus.message}</p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">4. Contrato</h2>
            <div
              tabIndex={0}
              role="document"
              aria-label="Texto do contrato"
              data-testid="contrato"
              className="mt-4 max-h-[28rem] overflow-y-auto rounded-xl border border-border bg-card p-6 text-sm leading-relaxed"
            >
              <h3 className="text-base font-bold">{contract.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">Versão {contract.version}</p>
              {contract.parties.map((party) => (
                <p key={party} className="mt-4">
                  {party}
                </p>
              ))}
              {contract.clauses.map((clause) => (
                <div key={clause.title} className="mt-6">
                  <h4 className="font-semibold">{clause.title}</h4>
                  {clause.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="mt-2 text-muted-foreground">
                      {paragraph}
                    </p>
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-start gap-3">
              <Checkbox
                id="accepted"
                checked={accepted}
                aria-invalid={Boolean(errors.accepted)}
                onCheckedChange={(checked) => {
                  setAccepted(checked === true);
                  setErrors((current) => ({ ...current, accepted: undefined }) as Errors);
                }}
                className="mt-0.5"
              />
              <Label htmlFor="accepted" className="leading-relaxed">
                Li e aceito o Termo de Adesão e Contrato de Licença de Uso, e declaro que os dados
                informados são verdadeiros.
              </Label>
            </div>
            {errors.accepted ? <p className="mt-2 text-sm text-destructive">{errors.accepted}</p> : null}
          </section>

          {serverError ? (
            <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              {serverError}
            </p>
          ) : null}
          <Button type="submit" size="lg" disabled={cepStatus.loading || mutation.isPending || mutation.data?.ok === true}>
            {mutation.isPending || mutation.data?.ok ? "Abrindo o pagamento…" : "Aceitar contrato e ir para o pagamento"}
          </Button>
        </form>
        <PlanSummary plan={plan} />
      </div>
    </>
  );
}
