// Company panel shell imported from the owner-approved RM Prime /painel layout.
import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { meuPerfilNoTenant } from "@/lib/api/tenant.functions";
import { getTenantDomainState } from "@/lib/api/tenant-domain.functions";
import { workspaceTenantMark, type WorkspaceTenantIdentity } from "@/components/brand/TenantBrand";
import { PainelFrame, PainelMarca, painelLocal, painelNavItemClass, painelNavSubItemClass, painelSubDoCaminho, type PainelSub } from "@/components/workspace/PainelFrame";
import { PainelAvisos } from "@/components/workspace/PainelAvisos";
import { DESTINO_PASSO, PRIMEIROS_PASSOS_KEY } from "@/components/painel-config/PrimeirosPassosPage";
import { obterPrimeirosPassos } from "@/lib/api/tenant-onboarding.functions";
import { resumirPrimeirosPassos } from "@/lib/onboarding";
import logoRmPrime from "@/assets/logo-rm-prime.png.asset.json";

const PAPEL: Record<string, string> = { owner: "Administrador", admin: "Administrador", manager: "Gerente", broker: "Corretor", captador: "Captador", secretaria: "Secretária", viewer: "Visualizador" };

const ROTAS = {
  "": "/$tenantSlug/admin",
  "/leads": "/$tenantSlug/admin/leads",
  "/imoveis": "/$tenantSlug/admin/imoveis",
  "/gestao-equipe": "/$tenantSlug/admin/gestao-equipe",
  "/memberships": "/$tenantSlug/admin/memberships",
  "/perfis": "/$tenantSlug/admin/perfis",
  "/marketing": "/$tenantSlug/admin/marketing",
  "/campanhas": "/$tenantSlug/admin/campanhas",
  "/landing-pages": "/$tenantSlug/admin/landing-pages",
  "/blog": "/$tenantSlug/admin/blog",
  "/taxas": "/$tenantSlug/admin/taxas",
  "/configuracoes": "/$tenantSlug/admin/configuracoes",
  "/dados-cadastrais": "/$tenantSlug/admin/dados-cadastrais",
  "/domains": "/$tenantSlug/admin/domains",
  "/site": "/$tenantSlug/admin/site",
  "/faq": "/$tenantSlug/admin/faq",
  "/suporte": "/$tenantSlug/admin/suporte",
} as const satisfies Record<PainelSub, string>;

export function TenantPainelShell({ tenant, children }: { tenant: WorkspaceTenantIdentity; children: ReactNode }) {
  const caminho = useRouterState({ select: (s) => s.location.pathname });
  const perfilFn = useServerFn(meuPerfilNoTenant);
  const { data: perfil } = useQuery({ queryKey: ["painel-perfil", tenant.id], queryFn: () => perfilFn(), staleTime: 5 * 60_000 });
  const dominiosFn = useServerFn(getTenantDomainState);
  const { data: dominios } = useQuery({ queryKey: ["painel-site", tenant.id], queryFn: () => dominiosFn(), staleTime: 5 * 60_000, retry: false });
  const passosFn = useServerFn(obterPrimeirosPassos);
  const { data: passos } = useQuery({ queryKey: PRIMEIROS_PASSOS_KEY, queryFn: () => passosFn(), staleTime: 30_000, retry: false });
  const resumo = passos?.ehAdmin ? resumirPrimeirosPassos(passos) : null;
  const dominioAtivo = dominios?.domains.find((d) => d.enabled && d.status === "active" && d.hostnameKind === "canonical") ?? dominios?.domains.find((d) => d.enabled && d.status === "active");
  const urlSite = dominioAtivo ? `https://${dominioAtivo.normalizedHostname}` : null;
  const base = `/${tenant.slug}/admin`;
  const ativo = caminho.startsWith(base) ? painelSubDoCaminho(caminho.slice(base.length)) : null;
  const local = ativo === null ? null : painelLocal(ativo);
  // Logo aprovada da RM Prime (h-24 em fundo claro), idêntica ao /painel original.
  const logoSrc = tenant.slug === "rmprime" ? logoRmPrime.url : workspaceTenantMark(tenant);
  const naHome = ativo === "";
  const titulo = local ? (local.filho && local.filho.sub !== local.item.sub ? `${local.item.rotulo} › ${local.filho.rotulo}` : local.item.rotulo) : tenant.name;

  const sair = (
    <Button variant="ghost" size="sm" onClick={() => void supabase.auth.signOut()} className="mt-3 w-full justify-start text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
      <LogOut className="mr-2 h-4 w-4" /> Sair
    </Button>
  );

  return (
    <PainelFrame
      shell="tenant-painel"
      marca={<PainelMarca logo={logoSrc} nome={tenant.name} />}
      ativo={ativo}
      renderItem={(item, fechar) => (
        <Link key={item.rotulo} to={ROTAS[item.sub]} params={{ tenantSlug: tenant.slug }} onClick={fechar} aria-current={local?.item === item && !local.filho ? "page" : undefined} className={painelNavItemClass(local?.item === item)}>
          <item.icone className="h-4 w-4" /> {item.rotulo}
        </Link>
      )}
      renderFilho={(filho, fechar) => (
        <Link key={filho.rotulo} to={ROTAS[filho.sub]} params={{ tenantSlug: tenant.slug }} onClick={fechar} aria-current={local?.filho === filho ? "page" : undefined} className={painelNavSubItemClass(local?.filho === filho)}>
          {filho.rotulo}
        </Link>
      )}
      rodape={<>
        <p className="text-sm font-medium text-sidebar-primary">{perfil?.nome}</p>
        <p className="text-xs text-sidebar-foreground/60">{perfil?.papel ? PAPEL[perfil.papel] ?? perfil.papel : ""}</p>
        {sair}
      </>}
      rodapeMobile={sair}
      titulo={titulo}
      subtitulo={naHome && perfil?.nome ? `Olá, ${perfil.nome}. Visão geral da operação${perfil.papel && PAPEL[perfil.papel] ? ` como ${PAPEL[perfil.papel].toLowerCase()}` : ""}.` : null}
      acoes={naHome && urlSite ? (
        <Button asChild variant="outline">
          <a href={urlSite} target="_blank" rel="noopener noreferrer">Ver o site</a>
        </Button>
      ) : null}
      avisos={resumo ? (
        <PainelAvisos
          avisos={resumo.avisos}
          renderAviso={(aviso, conteudo) => <Link to={DESTINO_PASSO[aviso.destino]} params={{ tenantSlug: tenant.slug }} className="block">{conteudo}</Link>}
        />
      ) : null}
    >
      {naHome && resumo && !resumo.completo ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-primary/30 bg-primary/5 p-5">
          <div>
            <h2 className="font-heading text-base font-semibold">Seja bem-vindo, {passos?.empresa || tenant.name}!</h2>
            <p className="text-sm text-muted-foreground">Agora vá ao menu Configurações para completar as informações. {resumo.pendentes === 1 ? "Falta 1 etapa" : `Faltam ${resumo.pendentes} etapas`}; a próxima é: {resumo.proximo?.titulo.toLowerCase()}.</p>
          </div>
          <Button asChild><Link to="/$tenantSlug/admin/configuracoes" params={{ tenantSlug: tenant.slug }}>Ir para Configurações</Link></Button>
        </div>
      ) : null}
      {children}
    </PainelFrame>
  );
}
