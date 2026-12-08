import { expect, test } from "bun:test";
import { PAINEL_MENU, painelLocal, painelSubDoCaminho } from "../../src/components/workspace/PainelFrame";
import { resumirPrimeirosPassos } from "../../src/lib/onboarding";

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
  expect(filhos("Configurações")).toEqual(["Primeiros passos", "Domínio", "Construtor de site"]);
});

test("o endereço aberto identifica o módulo, inclusive em telas internas", () => {
  expect(painelSubDoCaminho("")).toBe("");
  expect(painelSubDoCaminho("/imoveis/novo")).toBe("/imoveis");
  expect(painelSubDoCaminho("/campanhas/abc")).toBe("/campanhas");
  expect(painelSubDoCaminho("/desconhecido")).toBeNull();
});

test("os primeiros passos seguem a ordem domínio, usuários e permissões, site", () => {
  const r = resumirPrimeirosPassos({ dominio: "pendente", equipe: "pendente", site: "pendente", imoveis: 0 });
  expect(r.passos.map((p) => p.id)).toEqual(["dominio", "equipe", "site"]);
  expect(r.pendentes).toBe(3);
  expect(r.proximo?.id).toBe("dominio");
  expect(r.avisos.map((a) => a.id)).toEqual(["dominio", "equipe", "site"]);
});

test("o sininho lista só o que falta configurar", () => {
  const r = resumirPrimeirosPassos({ dominio: "concluido", equipe: "pendente", site: "andamento", imoveis: 0 });
  expect(r.avisos.map((a) => a.id)).toEqual(["equipe", "site"]);
  expect(r.completo).toBe(false);
});

test("com os três passos concluídos e nenhum imóvel, o aviso é cadastrar o primeiro imóvel", () => {
  const r = resumirPrimeirosPassos({ dominio: "concluido", equipe: "concluido", site: "concluido", imoveis: 0 });
  expect(r.completo).toBe(true);
  expect(r.avisos).toHaveLength(1);
  expect(r.avisos[0]?.titulo).toBe("Cadastre seu primeiro imóvel");
});

test("com tudo concluído e imóveis cadastrados não há avisos", () => {
  expect(resumirPrimeirosPassos({ dominio: "concluido", equipe: "concluido", site: "concluido", imoveis: 3 }).avisos).toEqual([]);
});
