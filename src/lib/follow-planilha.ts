import * as XLSX from "xlsx";

import type { LinhaFollow } from "@/lib/api/rm-follow.functions";

function chave(texto: unknown) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

function texto(valor: unknown) {
  const t = String(valor ?? "").trim();
  return t === "—" || t === "-" ? "" : t;
}

function numero(valor: unknown) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
  const limpo = String(valor ?? "").replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  const n = Number(limpo);
  return Number.isFinite(n) ? n : 0;
}

function sim(valor: unknown) {
  return chave(valor) === "sim";
}

/** Lê a planilha semanal BP 2 OS e devolve as linhas normalizadas. */
export async function lerPlanilhaFollow(arquivo: File): Promise<LinhaFollow[]> {
  const buffer = await arquivo.arrayBuffer();
  const pasta = XLSX.read(buffer, { type: "array" });
  const primeira = pasta.SheetNames[0];
  if (!primeira) throw new Error("A planilha está vazia.");
  const aba = pasta.Sheets[primeira];
  if (!aba) throw new Error("A planilha está vazia.");
  const matriz = XLSX.utils.sheet_to_json<unknown[]>(aba, { header: 1, defval: null, raw: true });

  const indiceCabecalho = matriz.findIndex((linha) => linha.some((celula) => chave(celula) === "cliente"));
  if (indiceCabecalho < 0) throw new Error("Não encontrei a coluna 'Cliente' na planilha.");

  const cabecalho = (matriz[indiceCabecalho] ?? []).map(chave);
  const col = (...nomes: string[]) => {
    for (const nome of nomes) {
      const i = cabecalho.indexOf(nome);
      if (i >= 0) return i;
    }
    return -1;
  };

  const mapa = {
    cliente: col("cliente"),
    telefone: col("telefone"),
    vc: col("vctotal", "vc"),
    observacao: col("observacao"),
    status: col("status"),
    oferta: col("oferta"),
    assinado: col("assinado"),
    en: col("enqueconverteu"),
    ticket: col("somatktvb", "somatkt", "tkt"),
    numcrs: col("ncrs", "nocrs", "nocr"),
    maisum: col("atendidopor1cr", "atendidoporcr"),
    corretor: col("crs", "cr"),
    dias: col("diaspexpirar", "diaspexpirar", "diasparaexpirar"),
    imovel: col("imovel"),
  };

  const linhas: LinhaFollow[] = [];
  for (const linha of matriz.slice(indiceCabecalho + 1)) {
    const cliente = mapa.cliente >= 0 ? texto(linha[mapa.cliente]) : "";
    const corretor = mapa.corretor >= 0 ? texto(linha[mapa.corretor]) : "";
    if (!cliente && !corretor) continue;
    const dias = mapa.dias >= 0 ? linha[mapa.dias] : null;
    linhas.push({
      cliente,
      telefone: mapa.telefone >= 0 ? texto(linha[mapa.telefone]) || null : null,
      visitas_confirmadas: mapa.vc >= 0 ? Math.round(numero(linha[mapa.vc])) : 0,
      observacao: mapa.observacao >= 0 ? texto(linha[mapa.observacao]) || null : null,
      status: mapa.status >= 0 ? texto(linha[mapa.status]) : "",
      oferta: mapa.oferta >= 0 ? texto(linha[mapa.oferta]) : "",
      assinado: mapa.assinado >= 0 ? sim(linha[mapa.assinado]) : false,
      en_converteu: mapa.en >= 0 ? texto(linha[mapa.en]) || null : null,
      ticket: mapa.ticket >= 0 ? numero(linha[mapa.ticket]) : 0,
      num_crs: mapa.numcrs >= 0 ? Math.max(0, Math.round(numero(linha[mapa.numcrs]))) : 1,
      mais_de_um_cr: mapa.maisum >= 0 ? sim(linha[mapa.maisum]) : false,
      corretor_nome: corretor || "Sem corretor",
      dias_expirar: dias === null || dias === "" ? null : Math.round(numero(dias)),
      imovel_url: mapa.imovel >= 0 ? texto(linha[mapa.imovel]).slice(0, 500) || null : null,
    });
  }

  if (linhas.length === 0) throw new Error("Não encontrei linhas de clientes na planilha.");
  return linhas;
}

export interface IndicadoresFollow {
  clientes: number;
  visitas: number;
  quentes: number;
  ofertas: number;
  conversoes: number;
  ticketTotal: number;
  ticketMedio: number;
  conversao: number;
}

export interface LinhaAgregada extends IndicadoresFollow {
  corretor: string;
}

interface RegistroBase {
  corretor_nome: string;
  visitas_confirmadas: number;
  status: string;
  oferta: string;
  assinado: boolean;
  ticket: number;
}

export function ehQuente(registro: RegistroBase) {
  const s = chave(registro.status);
  return s === "quente" || s === "comoferta";
}

export function temOferta(registro: RegistroBase) {
  const o = chave(registro.oferta);
  return o === "comoferta" || o === "convertido";
}

export function calcularIndicadores(registros: RegistroBase[]): IndicadoresFollow {
  const clientes = registros.length;
  const conversoes = registros.filter((r) => r.assinado || chave(r.oferta) === "convertido").length;
  const ticketTotal = registros.reduce((soma, r) => soma + r.ticket, 0);
  return {
    clientes,
    visitas: registros.reduce((soma, r) => soma + r.visitas_confirmadas, 0),
    quentes: registros.filter(ehQuente).length,
    ofertas: registros.filter(temOferta).length,
    conversoes,
    ticketTotal,
    ticketMedio: clientes > 0 ? ticketTotal / clientes : 0,
    conversao: clientes > 0 ? (conversoes / clientes) * 100 : 0,
  };
}

export function agregarPorCorretor(registros: RegistroBase[]): LinhaAgregada[] {
  const grupos = new Map<string, RegistroBase[]>();
  for (const registro of registros) {
    const nome = registro.corretor_nome || "Sem corretor";
    const atual = grupos.get(nome);
    if (atual) atual.push(registro);
    else grupos.set(nome, [registro]);
  }
  return [...grupos.entries()]
    .map(([corretor, linhas]) => ({ corretor, ...calcularIndicadores(linhas) }))
    .sort((a, b) => b.clientes - a.clientes);
}
