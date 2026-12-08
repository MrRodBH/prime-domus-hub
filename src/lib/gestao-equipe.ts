// Gestão Equipe: indicadores calculados sobre os dados do CRM (nenhuma planilha). Regras puras, usadas pelo painel e pela demonstração.
import type { EtapaCrm, TemperaturaLead } from "@/lib/rm-crm/types";

export type Temperatura = TemperaturaLead;
export interface ClienteEquipe {
  id: string; nome: string; telefone: string; corretor: string | null; etapa: EtapaCrm; criadoEm: string;
  /** Datas dos atendimentos registrados (ligação, WhatsApp, e-mail, reunião, anotação, outros), exceto visitas. */
  atendimentos: string[];
  /** Datas das visitas registradas. */
  visitas: string[];
  imovel: { titulo: string; slug: string } | null;
  /** Valor estimado do negócio; na falta dele, o preço do imóvel de interesse. */
  valor: number;
  proximaAcao: string | null;
  /** Temperatura marcada pelo corretor na ficha do cliente; null enquanto ninguém marcou. */
  temperatura: Temperatura | null;
}
export interface FiltroEquipe { corretor: string | null; inicio: Date | null; fim: Date | null; agora: Date }

export const SEM_CORRETOR = "Sem corretor";
const ENCERRADAS: readonly EtapaCrm[] = ["Negócio Fechado", "Perdido", "Descartado"];
const DIA = 86_400_000;

const maisRecente = (datas: string[]) => datas.reduce<string | null>((m, d) => (m === null || d > m ? d : m), null);

export function ultimoContato(c: ClienteEquipe): string | null {
  return maisRecente([...c.atendimentos, ...c.visitas]);
}

/** A temperatura é a que o corretor marcou na ficha. Negócios encerrados (fechado, perdido, descartado) não têm temperatura. */
export function temperaturaDoCliente(c: ClienteEquipe): Temperatura | null {
  return ENCERRADAS.includes(c.etapa) ? null : c.temperatura;
}

function noPeriodo(data: string, f: FiltroEquipe) {
  const t = new Date(data).getTime();
  return (f.inicio === null || t >= f.inicio.getTime()) && (f.fim === null || t <= f.fim.getTime());
}

export interface LinhaEquipe {
  cliente: ClienteEquipe; corretor: string; temperatura: Temperatura | null; ativo: boolean; visitasPeriodo: number; atendidoNoPeriodo: boolean;
  ultimoAtendimento: string | null; ultimaVisita: string | null; diasParado: number | null; semAtendimento: boolean;
}
export interface GrupoEquipe {
  corretor: string; clientes: number; atendidos: number; visitas: number; quentes: number; mornos: number; frios: number;
  semAtendimento: number; semTemperatura: number; fechados: number; vgvQuente: number;
}

export function resumirEquipe(clientes: ClienteEquipe[], filtro: FiltroEquipe) {
  const linhas: LinhaEquipe[] = clientes
    .filter((c) => filtro.corretor === null || (c.corretor ?? SEM_CORRETOR) === filtro.corretor)
    .map((c) => {
      const ultimo = ultimoContato(c);
      return {
        cliente: c, corretor: c.corretor ?? SEM_CORRETOR, temperatura: temperaturaDoCliente(c), ativo: !ENCERRADAS.includes(c.etapa),
        visitasPeriodo: c.visitas.filter((d) => noPeriodo(d, filtro)).length,
        atendidoNoPeriodo: [...c.atendimentos, ...c.visitas].some((d) => noPeriodo(d, filtro)),
        ultimoAtendimento: ultimo, ultimaVisita: maisRecente(c.visitas),
        diasParado: ultimo === null ? null : Math.max(0, Math.floor((filtro.agora.getTime() - new Date(ultimo).getTime()) / DIA)),
        semAtendimento: ultimo === null && !ENCERRADAS.includes(c.etapa),
      };
    });
  const grupos = new Map<string, GrupoEquipe>();
  for (const l of linhas) {
    const g = grupos.get(l.corretor) ?? { corretor: l.corretor, clientes: 0, atendidos: 0, visitas: 0, quentes: 0, mornos: 0, frios: 0, semAtendimento: 0, semTemperatura: 0, fechados: 0, vgvQuente: 0 };
    g.clientes += 1;
    if (l.atendidoNoPeriodo) g.atendidos += 1;
    g.visitas += l.visitasPeriodo;
    if (l.temperatura === "quente") { g.quentes += 1; g.vgvQuente += l.cliente.valor; }
    if (l.temperatura === "morno") g.mornos += 1;
    if (l.temperatura === "frio") g.frios += 1;
    if (l.ativo && l.temperatura === null) g.semTemperatura += 1;
    if (l.semAtendimento) g.semAtendimento += 1;
    if (l.cliente.etapa === "Negócio Fechado") g.fechados += 1;
    grupos.set(l.corretor, g);
  }
  const porCorretor = [...grupos.values()].sort((a, b) => b.clientes - a.clientes || a.corretor.localeCompare(b.corretor));
  const soma = (campo: keyof Omit<GrupoEquipe, "corretor">) => porCorretor.reduce((t, g) => t + g[campo], 0);
  const ativos = linhas.filter((l) => l.ativo);
  const mediaParado = (t: Temperatura) => {
    const dias = ativos.filter((l) => l.temperatura === t && l.diasParado !== null).map((l) => l.diasParado ?? 0);
    return dias.length ? Math.round(dias.reduce((a, b) => a + b, 0) / dias.length) : null;
  };
  return {
    linhas, porCorretor,
    totais: {
      clientes: linhas.length, atendidos: soma("atendidos"), visitas: soma("visitas"), quentes: soma("quentes"), mornos: soma("mornos"), frios: soma("frios"),
      semAtendimento: soma("semAtendimento"), semTemperatura: soma("semTemperatura"), fechados: soma("fechados"), vgvQuente: soma("vgvQuente"),
      comAcao: ativos.filter((l) => l.cliente.proximaAcao !== null).length, semAcao: ativos.filter((l) => l.cliente.proximaAcao === null).length,
      encerrados: linhas.filter((l) => l.cliente.etapa === "Perdido" || l.cliente.etapa === "Descartado").length,
      mediaParado: { quente: mediaParado("quente"), morno: mediaParado("morno"), frio: mediaParado("frio") },
    },
  };
}
