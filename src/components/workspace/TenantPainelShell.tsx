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
import { PAINEL_MENU, PainelFrame, PainelMarca, painelNavItemClass, type PainelMenuItem } from "@/components/workspace/PainelFrame";
import logoRmPrime from "@/assets/logo-rm-prime.png.asset.json";

const PAPEL: Record<string, string> = { owner: "Administrador", admin: "Administrador", manager: "Gerente", broker: "Corretor", captador: "Captador", secretaria: "Secretária", viewer: "Visualizador" };

const ROTAS = {
  "": "/$tenantSlug/admin",
  "/leads": "/$tenantSlug/admin/leads",
  "/imoveis": "/$tenantSlug/admin/imoveis",
  "/blog": "/$tenantSlug/admin/blog",
  "/campanhas": "/$tenantSlug/admin/campanhas",
  "/landing-pages": "/$tenantSlug/admin/landing-pages",
  "/site": "/$tenantSlug/admin/site",
  "/taxas": "/$tenantSlug/admin/taxas",
  "/marketing": "/$tenantSlug/admin/marketing",
  "/follow-crs": "/$tenantSlug/admin/follow-crs",
  "/memberships": "/$tenantSlug/admin/memberships",
} as const satisfies Record<PainelMenuItem["sub"], string>;

export function TenantPainelShell({ tenant, children }: { tenant: WorkspaceTenantIdentity; children: ReactNode }) {
  const caminho = useRouterState({ select: (s) => s.location.pathname });
  const perfilFn = useServerFn(meuPerfilNoTenant);
  const { data: perfil } = useQuery({ queryKey: ["painel-perfil", tenant.id], queryFn: () => perfilFn(), staleTime: 5 * 60_000 });
  const dominiosFn = useServerFn(getTenantDomainState);
  const { data: dominios } = useQuery({ queryKey: ["painel-site", tenant.id], queryFn: () => dominiosFn(), staleTime: 5 * 60_000, retry: false });
  const dominioAtivo = dominios?.domains.find((d) => d.enabled && d.status === "active" && d.hostnameKind === "canonical") ?? dominios?.domains.find((d) => d.enabled && d.status === "active");
  const urlSite = dominioAtivo ? `https://${dominioAtivo.normalizedHostname}` : null;
  const base = `/${tenant.slug}/admin`;
  const atual = PAINEL_MENU.find((i) => (i.sub === "" ? caminho === base || caminho === `${base}/` : caminho.startsWith(base + i.sub)));
  // Logo aprovada da RM Prime (h-24 em fundo claro), idêntica ao /painel original.
  const logoSrc = tenant.slug === "rmprime" ? logoRmPrime.url : workspaceTenantMark(tenant);
  const naHome = atual?.sub === "";

  const sair = (
    <Button variant="ghost" size="sm" onClick={() => void supabase.auth.signOut()} className="mt-3 w-full justify-start text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
      <LogOut className="mr-2 h-4 w-4" /> Sair
    </Button>
  );

  return (
    <PainelFrame
      shell="tenant-painel"
      marca={<PainelMarca logo={logoSrc} nome={tenant.name} />}
      renderItem={(item, fechar) => (
        <Link key={item.rotulo} to={ROTAS[item.sub]} params={{ tenantSlug: tenant.slug }} onClick={fechar} aria-current={atual === item ? "page" : undefined} className={painelNavItemClass(atual === item)}>
          <item.icone className="h-4 w-4" /> {item.rotulo}
        </Link>
      )}
      rodape={<>
        <p className="text-sm font-medium text-sidebar-primary">{perfil?.nome}</p>
        <p className="text-xs text-sidebar-foreground/60">{perfil?.papel ? PAPEL[perfil.papel] ?? perfil.papel : ""}</p>
        {sair}
      </>}
      rodapeMobile={sair}
      titulo={atual?.rotulo ?? tenant.name}
      subtitulo={naHome && perfil?.nome ? `Olá, ${perfil.nome}. Visão geral da operação${perfil.papel && PAPEL[perfil.papel] ? ` como ${PAPEL[perfil.papel].toLowerCase()}` : ""}.` : null}
      acoes={naHome && urlSite ? (
        <Button asChild variant="outline">
          <a href={urlSite} target="_blank" rel="noopener noreferrer">Ver o site</a>
        </Button>
      ) : null}
    >
      {children}
    </PainelFrame>
  );
}
