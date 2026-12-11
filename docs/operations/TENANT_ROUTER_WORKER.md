# Roteamento automático — preparação e ativação controlada

## O que esta entrega faz

Worker separado de encaminhamento para o site já publicado no Lovable. Não hospeda outra cópia do aplicativo, não substitui o processador de domínios e não grava DNS. O servidor verifica uma assinatura HMAC antes de restaurar o endereço público; a resolução da empresa e as permissões continuam no modelo existente. Um `X-Forwarded-Host` livre nunca é aceito como autoridade.

Consultados: AGENTS.md, ADR/DOMAIN_AUTOMATION_SUPABASE.md, DOMAIN_AUTOMATION_ROLLOUT.md e commits 89d387e7 / 2a07ad48. A instrução atual autoriza um Worker de **roteamento**, não um segundo Worker de automação/cron. Não confundir as responsabilidades.

## Antes de alterar tráfego

1. Conectar a conta Cloudflare pelo formulário seguro. Token restrito à conta correta: **Conta → Workers Scripts → Editar**, **Zona → Workers Routes → Editar** e **Zona → Zona → Ler** na zona realone.com.br. Não usar Global API Key. Permissões adicionais só se a operação específica exigir.
2. Criar Worker separado `realone-tenant-router` a partir do módulo pronto `workers/tenant-router/worker.mjs`. Seu fonte é `index.ts` com dependência compartilhada. Regenerar apenas esse módulo com `node scripts/domains/build-tenant-router.mjs`, sem empacotar o aplicativo.
3. Configurar `TENANT_ROUTER_ORIGIN=https://realone.com.br` no Worker e no servidor publicado. Essa origem conhecida tem rota própria sem Worker e evita tanto a rota wildcard quanto o redirecionamento da hospedagem para o endereço técnico `prime-domus-hub.lovable.app`.
4. Gerar no formulário seguro um segredo compartilhado `TENANT_ROUTER_SECRET` de no mínimo 64 caracteres. Copiar o mesmo valor para o segredo do Worker e salvá-lo no Real One. Não reutilizar segredo de certificado, de cron ou de prova de domínio.
5. Publicar o Real One com essas configurações **antes** de ligar qualquer rota ao Worker.

## Rotas: somente após confirmar impacto

A documentação oficial explica que `*/*` na zona SaaS recebe os custom hostnames. Não basta uma rota no nome do fallback origin. A rota abrangente afeta todo tráfego proxied que entra nessa zona e precisa de exclusões mais específicas, sem Worker, para os hosts próprios (`realone.com.br/*`, `www.realone.com.br/*`, `origin.realone.com.br/*` e outros hosts existentes inventariados). Clientes que usam proxy Cloudflare têm particularidades de correspondência; verificar as rotas antes de ativar.

Não mudar fallback origin, DNS da RM Prime, certificados, regras existentes ou rotas sem inventário e confirmação explícita do proprietário. Primeiro testar um hostname piloto não cadastrado na hospedagem; depois confirmar a mudança global e manter rollback pela remoção da nova rota. Enquanto não homologado, preservar o caminho atual que mantém a RM Prime online.

## Aceitação real obrigatória

- Hostname piloto novo, sem cadastro no Lovable: DNS válido, TLS válido, prova assinada 204, ativação pela reconciliação e catálogo correto.
- Três empresas: conteúdo próprio, host desconhecido negado e impossibilidade de obter autoridade por headers falsos.
- Alias www: 308 para sua própria raiz, preservando caminho e consulta.
- Navegação SSR + navegador, login, cookies e envio real de formulário; rotas administrativas mantêm requireTenant e auth.
- Hosts SaaS, pagamento e webhook não passam pela nova ponte.
- Inspecionar cache existente e regras de cache da zona: não permitir compartilhamento de resposta pelo Host da origem comum.
- Confirmar o custo vigente do plano Workers; a cota gratuita não é garantia de tráfego ilimitado. Cada navegação pode gerar várias solicitações, inclusive fotos e arquivos.

## Limitação que permanece

Este Worker resolve encaminhamento, não autorização para editar DNS do cliente. A conexão assistida (Entri/Domain Connect ou integração autorizada com o provedor) é uma entrega separada. O fluxo atual também exige configuração server-side das zonas de leitura de DNS; não declarar onboarding universal pronto sem qualificar essa dependência.

## Correção da validação compartilhada — 2026-12-08

Consultados AGENTS.md, ADR de automação, rollout, este roteiro e commits 39443cf6/fa868477/2e3d0a03. O teste assinado contra a origem publicada retornou 403 antes de encaminhar ao tenant. A validação duplicada é substituída por um mínimo compartilhado de 32 caracteres; a recomendação de geração aleatória forte permanece. Não registrar tamanho, valor ou assinatura de segredos reais.

O subdomínio `cliente-teste.realone.com.br` sugerido no chat NÃO serve como piloto com o contrato atual: todos os hosts próprios Real One são excluídos deliberadamente. Não abrir essa exclusão nem cadastrar tenant por escrita direta para contornar o teste. Nenhum DNS, domínio ou rota global será criado nesta correção. O www ainda retorna 403: DNS corrigido não comprova emissão de certificado ou ativação.

Aceitação pendente: publicar a correção no aplicativo, repetir requisição assinada real e somente depois qualificar tráfego pelo Worker com hostname permitido e autorização de impacto. Um teste direto à origem valida o ingresso, não o caminho público completo nem onboarding universal.

Entrega corretiva: 26 verificações da ponte passaram; ingresso local aceitou a configuração segura existente sem expor credenciais; build OK e /auth no navegador retornou 200 sem erros. Worker atualizado isoladamente via API (HTTP 200), deployment `612a857539f54aaaa1cbce057aec988e`, preservando bindings secretos e variáveis. Não houve criação de domínio, DNS, vínculo tenant ou rota. Próxima ação do owner: Lovable → Publish → Publish changes; depois repetir o teste publicado. Não afirmar etapa 2 concluída antes disso.

Fonte: https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/advanced-settings/worker-as-origin/

Estado desta entrega: preparação com testes controlados; nenhuma rota Cloudflare ou DNS de produção alterado. Não anunciar operação automática concluída antes da aceitação real.

Validação local: 22 verificações de ponte (três hosts, assinatura, adulteração, origem fixa, corpo e redirecionamentos), suítes connection-execution e supabase-automation e regressão completa Round56 passaram. Tela /auth retorna 200 e abre sem erros no navegador. Os testes controlados não substituem a homologação pública do hostname piloto.

## 2026-12-08 — publicação isolada autorizada

Continuidade consultada: AGENTS.md, ADR de automação, rollout, análise DOMAIN_CONNECTION_EXECUTION_SAFETY.md e commit 39443cf6. A autorização atual permite publicar a ponte; não elimina as condições de segredo compartilhado, publicação do aplicativo e homologação antes da mudança global.

- Conexão SaaS Cloudflare API: acesso confirmado. Inventário da zona realone.com.br contém somente `realone.com.br/*` e `*.realone.com.br/*`, ambas sem Worker. Preservadas integralmente.
- Publicado `realone-tenant-router` via API (HTTP 200), deployment `f2d5907fa9fc4bdb89ee5bdcc6ad42b4`, origem fixa `https://prime-domus-hub.lovable.app`, compatibility date 2026-12-08. Nenhuma rota atribuída, DNS/fallback/certificado alterado ou segredo incluído no arquivo de upload.
- `TENANT_ROUTER_ORIGIN` salvo no Real One. Testes da ponte: 22 asserções aprovadas novamente.
- Segredo compartilhado exige formulário seguro com geração e cópia pelo proprietário para Cloudflare → Workers & Pages → realone-tenant-router → Settings → Variables and Secrets → Add → Secret → `TENANT_ROUTER_SECRET`. Nunca gerar por comando, imprimir ou gravar o valor em arquivo. A ferramenta de geração interna não permite a cópia externa necessária.
- Próximo bloqueio: proprietário concluir o mesmo segredo nos dois ambientes. Depois publicar o Real One, qualificar hostname piloto não registrado na hospedagem e confirmar impacto da rota global `*/*`. Não anunciar conexão automática concluída nesta etapa. Uso Workers acima da franquia pode gerar cobrança; nenhuma assinatura paga foi ativada.
- Formulário seguro confirmou `TENANT_ROUTER_SECRET` salvo no Real One. A consulta de nomes de secrets do Worker retornou lista vazia (HTTP 200): ainda falta o proprietário copiar a chave ao Worker. Não testar assinaturas nem ativar rotas antes dessa configuração. Prévia: build OK em 2026-12-08T01:03:33Z. Não houve publicação do aplicativo nesta etapa.