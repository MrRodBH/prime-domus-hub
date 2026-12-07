// Demonstração pública: a mesma moldura e o mesmo dashboard do painel da empresa, com uma imobiliária fictícia.
import { useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { OperationalDashboardView } from "@/components/dashboard/OperationalDashboard";
import { CONTEXTO_DEMONSTRACAO } from "@/components/demo/demo-data";
import { Button } from "@/components/ui/button";
import { PAINEL_MENU, PainelFrame, PainelMarca, painelNavItemClass, type PainelMenuItem } from "@/components/workspace/PainelFrame";
import { summarizeOperational } from "@/lib/operational-dashboard";
import { DemoHelp } from "./DemoHelp";
import { DemoBlog, DemoCampanhas, DemoCrm, DemoFollow, DemoImoveis, DemoLandingPages, DemoMarketing, DemoSite, DemoTaxas, DemoUsuarios } from "./DemoModules";
import { DEMO_IMOVEIS, DEMO_USUARIO, buildDemoLeads } from "./demo-tenant-data";

export type DemoModulo = PainelMenuItem["sub"];
export const DEMO_MODULOS: readonly string[] = PAINEL_MENU.map((i) => i.sub);

export function TenantDemoWorkspace({ modulo }: { modulo: DemoModulo }) {
  const navigate = useNavigate();
  const leads = useMemo(() => buildDemoLeads(new Date()), []);
  const resumo = useMemo(() => summarizeOperational(leads), [leads]);
  const atual = PAINEL_MENU.find((i) => i.sub === modulo) ?? PAINEL_MENU[0];
  const empresa = CONTEXTO_DEMONSTRACAO.tenant.nome;
  const bloquear = () =>
    toast("Na demonstração os dados são fictícios e não podem ser alterados.", {
      description: "Escolha um plano para usar este recurso com os dados da sua imobiliária.",
      action: { label: "Escolher plano", onClick: () => void navigate({ to: "/planos" }) },
    });
  const planos = <Button asChild size="sm"><Link to="/planos">Escolher plano</Link></Button>;
  const rodape = (
    <>
      <p className="text-sm font-medium text-sidebar-primary">{DEMO_USUARIO.nome}</p>
      <p className="text-xs text-sidebar-foreground/60">{DEMO_USUARIO.papel}</p>
      <Button asChild size="sm" className="mt-3 w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"><Link to="/planos">Escolher plano</Link></Button>
    </>
  );

  return (
    <>
      <PainelFrame
        shell="tenant-demo"
        marca={<PainelMarca logo={null} nome={empresa} />}
        renderItem={(item, fechar) => (
          <Link key={item.rotulo} to="/demonstracao" search={item.sub ? { modulo: item.sub } : {}} onClick={fechar} aria-current={atual === item ? "page" : undefined} className={painelNavItemClass(atual === item)}>
            <item.icone className="h-4 w-4" /> {item.rotulo}
          </Link>
        )}
        rodape={rodape}
        rodapeMobile={rodape}
        faixa={
          <div className="flex flex-wrap items-center justify-between gap-3 bg-primary px-4 py-2.5 text-sm text-primary-foreground md:px-8">
            <p>Demonstração do Real One com dados fictícios da <strong>{empresa}</strong>. É este o painel que sua imobiliária recebe.</p>
            <Button asChild size="sm" variant="secondary"><Link to="/planos">Escolher plano</Link></Button>
          </div>
        }
        titulo={atual.rotulo}
        subtitulo={atual.sub === "" ? `Olá, ${DEMO_USUARIO.nome}. Visão geral da operação como administrador.` : null}
        acoes={atual.sub === "" ? <Button variant="outline" onClick={bloquear}>Ver o site</Button> : null}
      >
        <div className="pb-20">
          {modulo === "" ? <OperationalDashboardView resumo={resumo} imoveisAtivos={DEMO_IMOVEIS.filter((i) => i.status === "Disponível").length} /> : null}
          {modulo === "/leads" ? <DemoCrm leads={leads} bloquear={bloquear} /> : null}
          {modulo === "/imoveis" ? <DemoImoveis bloquear={bloquear} /> : null}
          {modulo === "/blog" ? <DemoBlog bloquear={bloquear} /> : null}
          {modulo === "/campanhas" ? <DemoCampanhas bloquear={bloquear} /> : null}
          {modulo === "/landing-pages" ? <DemoLandingPages bloquear={bloquear} /> : null}
          {modulo === "/site" ? <DemoSite bloquear={bloquear} /> : null}
          {modulo === "/taxas" ? <DemoTaxas bloquear={bloquear} /> : null}
          {modulo === "/marketing" ? <DemoMarketing bloquear={bloquear} /> : null}
          {modulo === "/follow-crs" ? <DemoFollow bloquear={bloquear} /> : null}
          {modulo === "/memberships" ? <DemoUsuarios bloquear={bloquear} /> : null}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-5">
            <p className="text-sm text-muted-foreground">Gostou do que viu? Todos os recursos acima estão incluídos em todos os planos.</p>
            {planos}
          </div>
        </div>
      </PainelFrame>
      <DemoHelp />
    </>
  );
}
