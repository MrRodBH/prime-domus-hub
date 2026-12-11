# Restauração pontual da entrada do Real One

## Decisão e continuidade
- Instrução atual do owner (08/12/2026): abrir realone.com.br na demonstração do SaaS, preservando integralmente sua apresentação; o trabalho de templates é exclusivo dos tenants.
- Consultados: AGENTS.md, docs/architecture/OWNER_UI_APPROVALS.md, roadmap.md e histórico de src/lib/p0-homologation-entry.ts.
- A instrução atual substitui somente o destino `/plataforma` registrado no commit b1986bdd; não desfaz a página institucional nem a evolução do construtor.

## Impacto delimitado
- Raiz dos hosts SaaS reconhecidos: `/demonstracao`, mantendo o hostname solicitado.
- Domínios dos tenants, autenticação, menus, telas, planos e conteúdo da demonstração: nenhuma alteração.
- Testes: tests/marketing/public-entry.test.ts protege o domínio oficial, aliases existentes, rotas explícitas e exclusão dos domínios dos tenants.

## Lacuna de entrega
O comportamento do domínio publicado só muda após o owner clicar em Publish → Publish changes; nenhuma configuração de domínio é necessária.