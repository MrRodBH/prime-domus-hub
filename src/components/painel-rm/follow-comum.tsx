import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { RegistroFollow } from "@/lib/api/rm-follow.functions";
import { ehQuente, temOferta } from "@/lib/follow-planilha";

/* Paleta colorida — uma cor distinta por corretor (meta: 10 corretores). */
export const CORES = ["#0b4a54", "#c9a227", "#2b6cb0", "#d97706", "#a0344a", "#2f855a", "#6b46c1", "#db5a8a", "#8b5e34", "#4a6fa5"];

/* Cores do funil da semana, por etapa. */
export const CORES_FUNIL: Record<string, string> = {
  "Sem visita": "#c0392b",
  Morno: "#8b5e34",
  Quente: "#e0b100",
  "Com oferta": "#2b6cb0",
  Assinado: "#2f855a",
};

export const METRICAS = [
  { valor: "clientes", rotulo: "Clientes" },
  { valor: "visitas", rotulo: "Visitas confirmadas" },
  { valor: "quentes", rotulo: "Clientes quentes" },
  { valor: "ofertas", rotulo: "Ofertas" },
  { valor: "conversoes", rotulo: "Conversões" },
  { valor: "ticketTotal", rotulo: "Ticket total" },
  { valor: "ticketMedio", rotulo: "Ticket médio" },
  { valor: "conversao", rotulo: "Taxa de conversão (%)" },
] as const;

export type Metrica = (typeof METRICAS)[number]["valor"];

export const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function formatarValor(metrica: Metrica, valor: number) {
  if (metrica === "ticketTotal" || metrica === "ticketMedio") return moeda.format(valor);
  if (metrica === "conversao") return `${valor.toFixed(1)}%`;
  return String(Math.round(valor));
}

export function formatarData(iso: string) {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function primeiroNome(nome: string) {
  return nome.split(" ").slice(0, 2).join(" ");
}

export function Indicador({
  titulo,
  valor,
  anterior,
  formato = "numero",
}: {
  titulo: string;
  valor: number;
  anterior?: number | undefined;
  formato?: "numero" | "moeda" | "percentual";
}) {
  const texto =
    formato === "moeda" ? moeda.format(valor) : formato === "percentual" ? `${valor.toFixed(1)}%` : String(Math.round(valor));
  const variacao = anterior === undefined || anterior === 0 ? null : ((valor - anterior) / anterior) * 100;
  return (
    <Card className="min-w-fit flex-1">
      <CardContent className="p-2.5">
        <p className="flex items-baseline justify-start gap-0.5 whitespace-nowrap overflow-hidden">
          <span className="text-sm font-bold uppercase text-primary">{titulo}</span>
          <span className="text-sm font-bold text-foreground">=</span>
          <span className="text-xs font-bold leading-none text-foreground">{texto}</span>
        </p>
        {variacao !== null && (
          <p
            className={`mt-1 flex items-center justify-start gap-1 text-[10px] font-medium leading-tight ${
              variacao > 0 ? "text-emerald-600" : variacao < 0 ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {variacao > 0 ? <ArrowUp className="h-2.5 w-2.5" /> : variacao < 0 ? <ArrowDown className="h-2.5 w-2.5" /> : <Minus className="h-2.5 w-2.5" />}
            <span className="whitespace-nowrap">{Math.abs(variacao).toFixed(1)}% vs. anterior</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}

/** Filtra os clientes da semana conforme a etapa clicada no funil. */
export function filtrarEtapa(registros: RegistroFollow[], etapa: string) {
  switch (etapa) {
    case "Sem visita":
      return registros.filter((r) => r.visitas_confirmadas === 0);
    case "Morno":
      return registros.filter((r) => r.status.toLowerCase() === "morno");
    case "Quente":
      return registros.filter(ehQuente);
    case "Com oferta":
      return registros.filter(temOferta);
    case "Assinado":
      return registros.filter((r) => r.assinado);
    default:
      return [];
  }
}

/** Monta as 5 etapas do funil a partir dos registros da semana. */
export function montarFunil(registros: RegistroFollow[]) {
  return [
    { etapa: "Sem visita", total: registros.filter((r) => r.visitas_confirmadas === 0).length },
    { etapa: "Morno", total: registros.filter((r) => r.status.toLowerCase() === "morno").length },
    { etapa: "Quente", total: registros.filter(ehQuente).length },
    { etapa: "Com oferta", total: registros.filter(temOferta).length },
    { etapa: "Assinado", total: registros.filter((r) => r.assinado).length },
  ];
}

export interface DetalheClientes {
  titulo: string;
  linhas: RegistroFollow[];
}

/** Dialog com a lista de clientes de uma barra clicada (corretor ou etapa do funil). */
export function DialogDetalheClientes({
  detalhe,
  aoFechar,
  mostrarCorretor = true,
}: {
  detalhe: DetalheClientes | null;
  aoFechar: () => void;
  mostrarCorretor?: boolean;
}) {
  return (
    <Dialog open={detalhe !== null} onOpenChange={(aberto) => !aberto && aoFechar()}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>
            {detalhe?.titulo} — {detalhe?.linhas.length ?? 0}{" "}
            {(detalhe?.linhas.length ?? 0) === 1 ? "cliente" : "clientes"}
          </DialogTitle>
          <DialogDescription>Clientes da planilha da semana selecionada.</DialogDescription>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="sticky top-0 bg-background">
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="py-2 pr-3">Cliente</th>
                {mostrarCorretor && <th className="py-2 pr-3">Corretor</th>}
                <th className="py-2 pr-3">Visitas</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Oferta</th>
                <th className="py-2 pr-3">Assinado</th>
                <th className="py-2 pr-3">Ticket</th>
                <th className="py-2 pr-3">Prazo</th>
                <th className="py-2">Imóvel</th>
              </tr>
            </thead>
            <tbody>
              {[...(detalhe?.linhas ?? [])]
                .sort((a, b) => b.ticket - a.ticket)
                .map((linha) => (
                  <tr key={linha.id} className="border-b last:border-0">
                    <td className="py-2 pr-3">
                      <p className="font-medium">{linha.cliente || "—"}</p>
                      {linha.telefone && <p className="text-xs text-muted-foreground">{linha.telefone}</p>}
                    </td>
                    {mostrarCorretor && <td className="py-2 pr-3">{primeiroNome(linha.corretor_nome)}</td>}
                    <td className="py-2 pr-3">{linha.visitas_confirmadas}</td>
                    <td className="py-2 pr-3">{linha.status || "—"}</td>
                    <td className="py-2 pr-3">{linha.oferta || "—"}</td>
                    <td className="py-2 pr-3">{linha.assinado ? "Sim" : "Não"}</td>
                    <td className="py-2 pr-3">{moeda.format(linha.ticket)}</td>
                    <td
                      className={`py-2 pr-3 ${
                        linha.dias_expirar !== null && linha.dias_expirar < 0 ? "font-semibold text-destructive" : ""
                      }`}
                    >
                      {linha.dias_expirar === null ? "—" : `${linha.dias_expirar} dias`}
                    </td>
                    <td className="py-2">
                      {linha.imovel_url ? (
                        <a
                          href={linha.imovel_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary underline underline-offset-2"
                        >
                          Abrir
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              {(detalhe?.linhas.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-muted-foreground">
                    Nenhum cliente neste item.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}
