// Demonstração pública: a mesma moldura e o mesmo dashboard do painel da empresa, com uma imobiliária fictícia.
import { useMemo } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { OperationalDashboardView } from "@/components/dashboard/OperationalDashboard";
import { CONTEXTO_DEMONSTRACAO } from "@/components/demo/demo-data";
import { Button } from "@/components/ui/button";
import { PAINEL_SUBS, PainelFrame, PainelMarca, painelLocal, painelNavItemClass, painelNavSubItemClass, type PainelSub } from "@/components/workspace/PainelFrame";
import { PainelAvisos } from "@/components/workspace/PainelAvisos";
import { GestaoEquipeView } from "@/components/gestao-equipe/GestaoEquipeView";
import { PrimeirosPassosView } from "@/components/painel-config/PrimeirosPassosView";
import { FaqPainel } from "@/components/painel-ajuda/FaqPainel";
import { SuporteForm } from "@/components/painel-ajuda/SuporteForm";
import { PainelLayout } from "@/components/painel-rm/PainelLayout";
import { resumirPrimeirosPassos } from "@/lib/onboarding";
import { summarizeOperational } from "@/lib/operational-dashboard";
import { DemoHelp } from "./DemoHelp";
import { DemoBlog, DemoCampanhas, DemoCrm, DemoImoveis, DemoIndisponivel, DemoLandingPages, DemoMarketing, DemoSite, DemoTaxas, DemoUsuarios } from "./DemoModules";
import { DEMO_IMOVEIS, DEMO_USUARIO, buildDemoEquipe, buildDemoLeads } from "./demo-tenant-data";

export type DemoModulo = PainelSub;
export const DEMO_MODULOS: readonly string[] = PAINEL_SUBS;
// Na demonstração a empresa fictícia já concluiu os primeiros passos e tem imóveis: o sininho não tem pendências.
const DEMO_PASSOS = resumirPrimeirosPassos({ cadastro: "concluido", dominio: "concluido", equipe: "concluido", site: "concluido", imoveis: DEMO_IMOVEIS.length });

export function TenantDemoWorkspace({ modulo }: { modulo: DemoModulo }) {
  const navigate = useNavigate();
  const leads = useMemo(() => buildDemoLeads(new Date()), []);
  const resumo = useMemo(() => summarizeOperational(leads), [leads]);
  const agora = useMemo(() => new Date(), []);
  const equipe = useMemo(() => buildDemoEquipe(agora), [agora]);
  const local = painelLocal(modulo);
  const titulo = local.filho && local.filho.sub !== local.item.sub ? `${local.item.rotulo} › ${local.filho.rotulo}` : local.item.rotulo;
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
        ativo={modulo}
        renderItem={(item, fechar) => (
          <Link key={item.rotulo} to="/demonstracao" search={item.sub ? { modulo: item.sub } : {}} onClick={fechar} aria-current={local.item === item && !local.filho ? "page" : undefined} className={painelNavItemClass(local.item === item)}>
            <item.icone className="h-4 w-4" /> {item.rotulo}
          </Link>
        )}
        renderFilho={(filho, fechar) => (
          <Link key={filho.rotulo} to="/demonstracao" search={{ modulo: filho.sub }} onClick={fechar} aria-current={local.filho === filho ? "page" : undefined} className={painelNavSubItemClass(local.filho === filho)}>
            {filho.rotulo}
          </Link>
        )}
        avisos={<PainelAvisos avisos={DEMO_PASSOS.avisos} renderAviso={(_aviso, conteudo) => <button type="button" className="block w-full" onClick={bloquear}>{conteudo}</button>} />}
        rodape={rodape}
        rodapeMobile={rodape}
        faixa={
          <div className="flex flex-wrap items-center justify-between gap-3 bg-primary px-4 py-2.5 text-sm text-primary-foreground md:px-8">
            <p>Demonstração do Real One com dados fictícios da <strong>{empresa}</strong>. É este o painel que sua imobiliária recebe.</p>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild size="sm" variant="secondary"><Link to="/auth">Já sou Cliente</Link></Button>
              <Button asChild size="sm" variant="secondary"><Link to="/planos">Escolher plano</Link></Button>
            </div>
          </div>
        }
        titulo={titulo}
        subtitulo={modulo === "" ? `Olá, ${DEMO_USUARIO.nome}. Visão geral da operação como administrador.` : null}
        acoes={modulo === "" ? <Button variant="outline" onClick={bloquear}>Ver o site</Button> : null}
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
          {modulo === "/gestao-equipe" ? (
            <PainelLayout descricao="Desempenho da equipe calculado a partir dos clientes, atendimentos e visitas do CRM.">
              <GestaoEquipeView clientes={equipe} verEquipe siteUrl={null} agora={agora} />
            </PainelLayout>
          ) : null}
          {modulo === "/perfis" ? <DemoIndisponivel titulo="Perfis de acesso" texto="Defina o que cada perfil pode ver e fazer em cada módulo e escolha o perfil de cada pessoa da equipe." bloquear={bloquear} /> : null}
          {modulo === "/configuracoes" ? (
            <PrimeirosPassosView
              empresa={empresa} passos={DEMO_PASSOS.passos} completo={DEMO_PASSOS.completo} semImoveis={false}
              renderAcao={() => <Button variant="outline" onClick={bloquear}>Revisar</Button>}
              acaoImovel={null}
            />
          ) : null}
          {modulo === "/dados-cadastrais" ? <DemoIndisponivel titulo="Dados cadastrais" texto="Dados da imobiliária ou do corretor: documento, CRECI, e-mail e WhatsApp de contato e endereço comercial." bloquear={bloquear} /> : null}
          {modulo === "/domains" ? <DemoIndisponivel titulo="Domínio da imobiliária" texto="Informe o endereço do seu site, publique os registros indicados no provedor do domínio e acompanhe a conexão e o certificado de segurança." bloquear={bloquear} /> : null}
          {modulo === "/faq" ? <FaqPainel ajuda={<Button asChild variant="outline"><Link to="/demonstracao" search={{ modulo: "/suporte" }}>Falar com o suporte</Link></Button>} /> : null}
          {modulo === "/suporte" ? <SuporteForm enviando={false} enviado={false} onEnviar={bloquear} /> : null}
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
