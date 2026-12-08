import { expect, test } from "bun:test";
import { resumirEquipe, temperaturaDoCliente, type ClienteEquipe } from "../../src/lib/gestao-equipe";

const agora = new Date("2026-12-08T12:00:00Z");
const ha = (dias: number) => new Date(agora.getTime() - dias * 86_400_000).toISOString();
const cliente = (parcial: Partial<ClienteEquipe>): ClienteEquipe => ({
  id: Math.random().toString(36), nome: "Cliente", telefone: "", corretor: "Ana", etapa: "Conversando", criadoEm: ha(60),
  atendimentos: [], visitas: [], imovel: null, valor: 0, proximaAcao: null, temperatura: null, ...parcial,
});

test("a temperatura é a que o corretor marcou na ficha, sem cálculo automático", () => {
  expect(temperaturaDoCliente(cliente({ temperatura: "quente" }))).toBe("quente");
  expect(temperaturaDoCliente(cliente({ temperatura: "frio", atendimentos: [ha(1)] }))).toBe("frio");
  expect(temperaturaDoCliente(cliente({ etapa: "Proposta", atendimentos: [ha(1)] }))).toBeNull();
});

test("negócio encerrado não tem temperatura, mesmo se estava marcado", () => {
  for (const etapa of ["Negócio Fechado", "Perdido", "Descartado"] as const) {
    expect(temperaturaDoCliente(cliente({ etapa, temperatura: "quente" }))).toBeNull();
  }
});

test("indicadores por corretor e da equipe: visitas no período, sem atendimento e VGV dos quentes", () => {
  const carteira = [
    cliente({ corretor: "Ana", temperatura: "quente", atendimentos: [ha(2)], visitas: [ha(2), ha(40)], valor: 900_000 }),
    cliente({ corretor: "Ana", temperatura: "morno", atendimentos: [ha(12)], valor: 500_000 }),
    cliente({ corretor: "Bruno", valor: 300_000 }),
    cliente({ corretor: "Bruno", etapa: "Proposta", temperatura: "quente", atendimentos: [ha(30)], valor: 1_200_000 }),
    cliente({ corretor: null, etapa: "Negócio Fechado", temperatura: "quente", atendimentos: [ha(5)] }),
  ];
  const r = resumirEquipe(carteira, { corretor: null, inicio: new Date(ha(30)), fim: null, agora });
  expect(r.totais).toMatchObject({ clientes: 5, quentes: 2, mornos: 1, frios: 0, semTemperatura: 1, semAtendimento: 1, visitas: 1, fechados: 1, vgvQuente: 2_100_000 });
  const ana = r.porCorretor.find((g) => g.corretor === "Ana");
  expect(ana).toMatchObject({ clientes: 2, atendidos: 2, visitas: 1, quentes: 1, mornos: 1, vgvQuente: 900_000 });
  expect(r.porCorretor.map((g) => g.corretor)).toContain("Sem corretor");
});

test("o filtro por corretor mostra só a carteira dele", () => {
  const carteira = [cliente({ corretor: "Ana" }), cliente({ corretor: "Bruno" })];
  const r = resumirEquipe(carteira, { corretor: "Ana", inicio: null, fim: null, agora });
  expect(r.linhas).toHaveLength(1);
  expect(r.porCorretor.map((g) => g.corretor)).toEqual(["Ana"]);
});
