# Homologação da IA Real One — 05/12/2026

## Autoridade e continuidade
Solicitação atual do proprietário: homologar a IA antes de sua publicação manual do SaaS e preparação posterior da Cloudflare. Consultados AGENTS.md, OWNER_UI_APPROVALS.md, roadmap.md, memória do roteiro, histórico consolidado de aprovação da etapa 4, commit c2e4b9a7 e a fronteira de campanhas documentada em RM-PART4B-social-campaigns.md. Não reabre a homologação histórica de infraestrutura/PCA.

## Escopo e impacto
Verificação do botão **Atualizar análise inteligente**, na sessão real autorizada do Super Admin, e conferência independente dos indicadores por consulta somente leitura. Modelo e integração existentes preservados. Nenhuma mudança de interface, dados comerciais, permissões, DNS, hospedagem, cron ou publicação. Uma nova execução do teste ao vivo consome créditos de IA; não integra execução automática de CI.

## Evidência inicial
No preview local, `/super?view=dashboard` gerou análise às 15:53:46 UTC, em português, com quatro recomendações nas categorias Risco, Oportunidade e Ação. Conferência independente confirmou: RM Prime ativa, 1 imóvel com status ativo, 8 registros de corretores ativos, 0 leads nos últimos 30 dias, 0 leads sem corretor nesse período e 0 chamados abertos. O total de corretores representa cadastros ativos, não logins nem pessoas únicas auditadas.

A resposta não inventou receitas, taxas de conversão ou causas para a ausência de leads; apresentou checagem dos canais e da atribuição como recomendações, sem executar ações. Nenhum nome de lead, telefone ou e-mail é incluído no resumo enviado ao modelo. Empresas técnicas são excluídas pela classificação operacional existente. Autoridade global é verificada antes de leituras privilegiadas e inferência.

## Verificação reproduzível
Teste ao vivo: `tests/super-admin/test_ai_homologation.py`. Usa sessão autorizada, gera uma análise, confere 3–6 recomendações e categorias, verifica erros de execução no navegador e repete a chamada sem sessão para confirmar bloqueio antes de inferência. Imagens temporárias em `/tmp/browser/ai-homologacao/` não são anexos permanentes.

## Limites e próximo passo
Resultado final: segunda análise real concluída às 15:55:11 UTC, quatro recomendações válidas, sem erros de execução no navegador. Requisição anônima bloqueada, sem resultado de IA; a camada atual devolve HTTP 500 em vez de 401, portanto o teste comprova bloqueio, não semântica ideal do erro de autenticação. Os 15 testes existentes de campanhas, landing pages e imóveis passaram; último registro de compilação: `build OK`. Navegação não foi alterada. Nenhuma validação de papéis novos nem alteração de regras de acesso foi realizada.

Esta aceitação comprova o fluxo no preview, não o runtime publicado nem a virada do domínio do tenant. Após publicar o SaaS, repetir a análise em **Real One → Dashboard → Atualizar análise inteligente**. Cloudflare permanece inalterada; a substituição do site RM Prime exige validação separada do domínio, certificado, conteúdo público e rollback antes da virada. Os testes pendentes de PDFs/atualização BCB, importação real de Follow CRs e convites de corretores não são encerrados por esta homologação.