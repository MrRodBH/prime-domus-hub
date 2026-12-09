// Identificação do provedor de DNS de um domínio informado pelo administrador da empresa conectada.
// Só consulta DNS público; não cria nem altera nenhum registro de domínio.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireTenant } from "@/integrations/supabase/tenant-middleware";
import { identifyDnsProvider } from "@/lib/domains/dns-provider";
import { normalizeDomainHostname } from "@/lib/domains/domain-normalization";

export interface ProvedorDominioDto {
  dominio: string;
  /** "identificado": provedor conhecido; "desconhecido": DNS existe, provedor fora da lista; "sem-dns": domínio não encontrado. */
  situacao: "identificado" | "desconhecido" | "sem-dns";
  provedor: { id: string; nome: string; login: string } | null;
}

export const identificarProvedorDominio = createServerFn({ method: "POST" })
  .middleware([requireTenant])
  .inputValidator((d) => z.object({ dominio: z.string().trim().min(3).max(253) }).parse(d))
  .handler(async ({ data }): Promise<ProvedorDominioDto> => {
    let dominio: string;
    try {
      dominio = normalizeDomainHostname(data.dominio.replace(/^https?:\/\//i, "").replace(/\/.*$/, "")).registrableDomain;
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
    if (servidores.length === 0) return { dominio, situacao: "sem-dns", provedor: null };
    const provedor = identifyDnsProvider(servidores);
    return { dominio, situacao: provedor ? "identificado" : "desconhecido", provedor };
  });
