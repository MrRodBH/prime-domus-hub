# Roteamento automático — preparação e ativação controlada

## O que esta entrega faz

Worker separado de encaminhamento para o site já publicado no Lovable. Não hospeda outra cópia do aplicativo, não substitui o processador de domínios e não grava DNS. O servidor verifica uma assinatura HMAC antes de restaurar o endereço público; a resolução da empresa e as permissões continuam no modelo existente. Um `X-Forwarded-Host` livre nunca é aceito como autoridade.

Consultados: AGENTS.md, ADR/DOMAIN_AUTOMATION_SUPABASE.md, DOMAIN_AUTOMATION_ROLLOUT.md e commits 89d387e7 / 2a07ad48. A instrução atual autoriza um Worker de **roteamento**, não um segundo Worker de automação/cron. Não confundir as responsabilidades.

## Antes de alterar tráfego

1. Conectar a conta Cloudflare pelo formulário seguro. Token restrito à conta correta: **Conta → Workers Scripts → Editar**, **Zona → Workers Routes → Editar** e **Zona → Zona → Ler** na zona realone.com.br. Não usar Global API Key. Permissões adicionais só se a operação específica exigir.
2. Criar Worker separado `realone-tenant-router` a partir do módulo pronto `workers/tenant-router/worker.mjs`. Seu fonte é `index.ts` com dependência compartilhada. Regenerar apenas esse módulo com `node scripts/domains/build-tenant-router.mjs`, sem empacotar o aplicativo.
3. Configurar `TENANT_ROUTER_ORIGIN=https://prime-domus-hub.lovable.app` no Worker e no servidor publicado. Essa origem conhecida evita retornar à rota wildcard da zona SaaS.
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

Fonte: https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/start/advanced-settings/worker-as-origin/

Estado desta entrega: preparação com testes controlados; nenhuma rota Cloudflare ou DNS de produção alterado. Não anunciar operação automática concluída antes da aceitação real.

Validação local: 22 verificações de ponte (três hosts, assinatura, adulteração, origem fixa, corpo e redirecionamentos), suítes connection-execution e supabase-automation e regressão completa Round56 passaram. Tela /auth retorna 200 e abre sem erros no navegador. Os testes controlados não substituem a homologação pública do hostname piloto.