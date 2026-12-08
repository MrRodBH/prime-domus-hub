// Gestão Equipe: indicadores calculados sobre os dados do CRM (nenhuma planilha). Regras puras, usadas pelo painel e pela demonstração.
import type { EtapaCrm } from "@/lib/rm-crm/types";

export type Temperatura = "quente" | "morno" | "frio";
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
}
export interface FiltroEquipe { corretor: string | null; inicio: Date | null; fim: Date | null; agora: Date }

export const SEM_CORRETOR = "Sem corretor";
export const DIAS_QUENTE = 7;
export const DIAS_MORNO = 15;
const ENCERRADAS: readonly EtapaCrm[] = ["Negócio Fechado", "Perdido", "Descartado"];
const DIA = 86_400_000;

const maisRecente = (datas: string[]) => datas.reduce<string | null>((m, d) => (m === null || d > m ? d : m), null);

export function ultimoContato(c: ClienteEquipe): string | null {
  return maisRecente([...c.atendimentos, ...c.visitas]);
}

/** Quente: em proposta ou com atendimento/visita nos últimos 7 dias. Morno: atendido nos últimos 15 dias.
 *  Frio: sem atendimento há mais de 15 dias (ou nunca atendido). Negócios encerrados não têm temperatura. */
export function classificarTemperatura(c: ClienteEquipe, agora: Date): Temperatura | null {
  if (ENCERRADAS.includes(c.etapa)) return null;
  const ultimo = ultimoContato(c);
  const dias = ultimo === null ? null : (agora.getTime() - new Date(ultimo).getTime()) / DIA;
  if (c.etapa === "Proposta" || (dias !== null && dias <= DIAS_QUENTE)) return "quente";
  if (dias !== null && dias <= DIAS_MORNO) return "morno";
  return "frio";
}

function noPeriodo(data: string, f: FiltroEquipe) {
  const t = new Date(data).getTime();
  return (f.inicio === null || t >= f.inicio.getTime()) && (f.fim === null || t <= f.fim.getTime());
}

export interface LinhaEquipe {
  cliente: ClienteEquipe; corretor: string; temperatura: Temperatura | null; visitasPeriodo: number; atendidoNoPeriodo: boolean;
  ultimoAtendimento: string | null; ultimaVisita: string | null; diasParado: number | null; semAtendimento: boolean;
}
export interface GrupoEquipe {
  corretor: string; clientes: number; atendidos: number; visitas: number; quentes: number; mornos: number; frios: number;
  semAtendimento: number; fechados: number; vgvQuente: number;
}

export function resumirEquipe(clientes: ClienteEquipe[], filtro: FiltroEquipe) {
  const linhas: LinhaEquipe[] = clientes
    .filter((c) => filtro.corretor === null || (c.corretor ?? SEM_CORRETOR) === filtro.corretor)
    .map((c) => {
      const ultimo = ultimoContato(c);
      return {
        cliente: c, corretor: c.corretor ?? SEM_CORRETOR, temperatura: classificarTemperatura(c, filtro.agora),
        visitasPeriodo: c.visitas.filter((d) => noPeriodo(d, filtro)).length,
        atendidoNoPeriodo: [...c.atendimentos, ...c.visitas].some((d) => noPeriodo(d, filtro)),
        ultimoAtendimento: ultimo, ultimaVisita: maisRecente(c.visitas),
        diasParado: ultimo === null ? null : Math.max(0, Math.floor((filtro.agora.getTime() - new Date(ultimo).getTime()) / DIA)),
        semAtendimento: ultimo === null && !ENCERRADAS.includes(c.etapa),
      };
    });
  const grupos = new Map<string, GrupoEquipe>();
  for (const l of linhas) {
    const g = grupos.get(l.corretor) ?? { corretor: l.corretor, clientes: 0, atendidos: 0, visitas: 0, quentes: 0, mornos: 0, frios: 0, semAtendimento: 0, fechados: 0, vgvQuente: 0 };
    g.clientes += 1;
    if (l.atendidoNoPeriodo) g.atendidos += 1;
    g.visitas += l.visitasPeriodo;
    if (l.temperatura === "quente") { g.quentes += 1; g.vgvQuente += l.cliente.valor; }
    if (l.temperatura === "morno") g.mornos += 1;
    if (l.temperatura === "frio") g.frios += 1;
    if (l.semAtendimento) g.semAtendimento += 1;
    if (l.cliente.etapa === "Negócio Fechado") g.fechados += 1;
    grupos.set(l.corretor, g);
  }
  const porCorretor = [...grupos.values()].sort((a, b) => b.clientes - a.clientes || a.corretor.localeCompare(b.corretor));
  const soma = (campo: keyof Omit<GrupoEquipe, "corretor">) => porCorretor.reduce((t, g) => t + g[campo], 0);
  const ativos = linhas.filter((l) => l.temperatura !== null);
  const mediaParado = (t: Temperatura) => {
    const dias = ativos.filter((l) => l.temperatura === t && l.diasParado !== null).map((l) => l.diasParado ?? 0);
    return dias.length ? Math.round(dias.reduce((a, b) => a + b, 0) / dias.length) : null;
  };
  return {
    linhas, porCorretor,
    totais: {
      clientes: linhas.length, atendidos: soma("atendidos"), visitas: soma("visitas"), quentes: soma("quentes"), mornos: soma("mornos"), frios: soma("frios"),
      semAtendimento: soma("semAtendimento"), fechados: soma("fechados"), vgvQuente: soma("vgvQuente"),
      comAcao: ativos.filter((l) => l.cliente.proximaAcao !== null).length, semAcao: ativos.filter((l) => l.cliente.proximaAcao === null).length,
      encerrados: linhas.filter((l) => l.cliente.etapa === "Perdido" || l.cliente.etapa === "Descartado").length,
      mediaParado: { quente: mediaParado("quente"), morno: mediaParado("morno"), frio: mediaParado("frio") },
    },
  };
}
