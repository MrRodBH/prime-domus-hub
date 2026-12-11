import { expect, test } from "bun:test";
import { PAINEL_MENU, painelLocal, painelSubDoCaminho } from "../../src/components/workspace/PainelFrame";
import { estadoPassoSite, resumirPrimeirosPassos } from "../../src/lib/onboarding";

const filhos = (rotulo: string) => PAINEL_MENU.find((i) => i.rotulo === rotulo)?.filhos.map((f) => f.rotulo);

test("Campanhas e Landing pages ficam dentro de Marketing", () => {
  expect(filhos("Marketing")).toEqual(["Pixels e métricas", "Campanhas", "Landing pages"]);
  expect(painelLocal("/campanhas").item.rotulo).toBe("Marketing");
  expect(painelLocal("/landing-pages").item.rotulo).toBe("Marketing");
});

test("Usuários e Permissões ficam dentro de Gestão Equipe", () => {
  expect(filhos("Gestão Equipe")).toEqual(["Desempenho", "Usuários", "Permissões"]);
  expect(painelLocal("/memberships").item.rotulo).toBe("Gestão Equipe");
});

test("Domínio e Construtor de site ficam dentro de Configurações", () => {
  expect(filhos("Configurações")).toEqual(["Primeiros passos", "Dados cadastrais", "Domínio", "Construtor de site"]);
});

test("o endereço aberto identifica o módulo, inclusive em telas internas", () => {
  expect(painelSubDoCaminho("")).toBe("");
  expect(painelSubDoCaminho("/imoveis/novo")).toBe("/imoveis");
  expect(painelSubDoCaminho("/campanhas/abc")).toBe("/campanhas");
  expect(painelSubDoCaminho("/desconhecido")).toBeNull();
});

test("os primeiros passos seguem a ordem domínio, usuários e permissões, site", () => {
  const r = resumirPrimeirosPassos({ cadastro: "pendente", dominio: "pendente", equipe: "pendente", site: "pendente", imoveis: 0 });
  expect(r.passos.map((p) => p.id)).toEqual(["cadastro", "dominio", "equipe", "site"]);
  expect(r.pendentes).toBe(4);
  expect(r.proximo?.id).toBe("cadastro");
  expect(r.avisos.map((a) => a.id)).toEqual(["cadastro", "dominio", "equipe", "site"]);
});

test("o sininho lista só o que falta configurar", () => {
  const r = resumirPrimeirosPassos({ cadastro: "concluido", dominio: "concluido", equipe: "pendente", site: "andamento", imoveis: 0 });
  expect(r.avisos.map((a) => a.id)).toEqual(["equipe", "site"]);
  expect(r.completo).toBe(false);
});

test("com os quatro passos concluídos e nenhum imóvel, o aviso é cadastrar o primeiro imóvel", () => {
  const r = resumirPrimeirosPassos({ cadastro: "concluido", dominio: "concluido", equipe: "concluido", site: "concluido", imoveis: 0 });
  expect(r.completo).toBe(true);
  expect(r.avisos).toHaveLength(1);
  expect(r.avisos[0]?.titulo).toBe("Cadastre seu primeiro imóvel");
});

test("com tudo concluído e imóveis cadastrados não há avisos", () => {
  expect(resumirPrimeirosPassos({ cadastro: "concluido", dominio: "concluido", equipe: "concluido", site: "concluido", imoveis: 3 }).avisos).toEqual([]);
});

test("dados cadastrais é o primeiro passo e só conclui com documento, CRECI, e-mail e WhatsApp", async () => {
  const { cadastroCompleto, CADASTRO_VAZIO } = await import("../../src/lib/cadastro-empresa");
  const ok = { ...CADASTRO_VAZIO, tipo: "pf" as const, nome: "Maria Souza", documento: "123.456.789-09", creci: "12345", creciUf: "MG" as const, email: "maria@exemplo.com.br", whatsapp: "(31) 99999-0000" };
  expect(cadastroCompleto(ok)).toBe(true);
  expect(cadastroCompleto({ ...ok, creci: "" })).toBe(false);
  expect(cadastroCompleto({ ...ok, whatsapp: "" })).toBe(false);
  expect(cadastroCompleto({ ...ok, email: "sem-arroba" })).toBe(false);
  expect(cadastroCompleto({ ...ok, tipo: "pj" })).toBe(false);
});

test("personalizar o site só conclui quando o cliente publica pelo construtor", () => {
  // Empresa recém-criada: existe uma configuração técnica publicada, mas o construtor nunca foi usado.
  expect(estadoPassoSite("not_started", null)).toBe("pendente");
  expect(estadoPassoSite(null, null)).toBe("pendente");
  // Cliente começou a montar e salvou um rascunho.
  expect(estadoPassoSite("not_started", "in_progress")).toBe("andamento");
  // Cliente publicou pelo construtor.
  expect(estadoPassoSite("draft_ready", null)).toBe("concluido");
});
