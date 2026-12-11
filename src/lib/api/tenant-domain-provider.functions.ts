// Identificação do provedor de DNS de um domínio informado pelo administrador da empresa conectada.
// Só consulta DNS público; não cria nem altera nenhum registro de domínio.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { identifyDnsProvider } from "@/lib/domains/dns-provider";
import { resolveSiteAddress } from "@/lib/domains/site-address";

export interface ProvedorDominioDto {
  dominio: string;
  /** Endereço onde o site ficará publicado (em "www", salvo subendereço escolhido pelo cliente). */
  enderecoSite: string;
  /** Endereço sem "www" que deve redirecionar para o site; nulo quando não se aplica. */
  raiz: string | null;
  /** "identificado": provedor conhecido; "desconhecido": DNS existe, provedor fora da lista; "sem-dns": domínio não encontrado. */
  situacao: "identificado" | "desconhecido" | "sem-dns";
  provedor: { id: string; nome: string; login: string; areaDns?: string } | null;
}

export const identificarProvedorDominio = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .inputValidator((d) => z.object({ dominio: z.string().trim().min(3).max(253) }).parse(d))
  .handler(async ({ data }): Promise<ProvedorDominioDto> => {
    let dominio: string;
    let enderecoSite: string;
    let raiz: string | null;
    try {
      const endereco = resolveSiteAddress(data.dominio);
      dominio = endereco.registrableDomain;
      enderecoSite = endereco.siteHostname;
      raiz = endereco.rootHostname;
    } catch {
      throw new Error("Digite um domínio válido, como suaimobiliaria.com.br.");
    }
    const { observeDnsNameservers } = await import("@/lib/domains/dns-observation.server");
    let servidores: readonly string[];
    try {
      servidores = await observeDnsNameservers(dominio);
    } catch {
      throw new Error("Não foi possível consultar o domínio agora. Tente novamente em instantes.");
    }
    if (servidores.length === 0) return { dominio, enderecoSite, raiz, situacao: "sem-dns", provedor: null };
    const provedor = identifyDnsProvider(servidores);
    return { dominio, enderecoSite, raiz, situacao: provedor ? "identificado" : "desconhecido", provedor };
  });
