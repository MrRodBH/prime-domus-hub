# Adesão: ViaCEP e atendimento comercial com IA

## Autoridade e continuidade
Pedido atual do owner: fechar ViaCEP sem deixá-lo em backlog, não exigir nova compra de teste, seguir diretamente à etapa 4. Consultados AGENTS.md, OWNER_UI_APPROVALS.md, roadmap.md, ADR-006, BCA-01 impact analysis, memórias de contratação e sequência, commits ee41a504/df358930/83fa3e63 e evidência da compra relatada no histórico desta conversa.

O status histórico de BCA-01 (implementação não iniciada) não prevalece sobre as autorizações recentes e os commits das três etapas de adesão. A pendência histórica de compra completa não foi auditada novamente nesta entrega; a evidência anterior é reutilizada. Não houve mudança em cobrança, contrato, provisionamento, autorização ou navegação autenticada.

## Entrega
- `/contratar`: consulta ViaCEP automática após oito dígitos, cancelamento de consultas anteriores, proteção de edições durante a consulta, preenchimento de logradouro/bairro/cidade/UF, número e complemento manuais; mensagem de falha permite completar manualmente. Alterações dos dados retiram o aceite anterior e o pagamento fica desabilitado durante a consulta.
- `/planos`: seis perguntas frequentes e formulário de pergunta com resposta de IA, carregamento, erro recuperável e preservação da pergunta. Texto de IA é renderizado como texto, nunca HTML.
- Conhecimento público: recursos aprovados e planos ativos lidos no servidor pela mesma projeção usada no catálogo. Não lê contratos individuais, clientes, contas, leads, imóveis ou métricas de empresas.
- SDK AI Gateway, modelo padrão da orientação atual `openai/gpt-6-astra`, Responses em stream consumido até o final, sem timeout/replay automático; modelos existentes permanecem inalterados. Tipos gerados persistidos.
- Limites defensivos: 10 consultas por origem a cada 10 minutos e 200 globais/dia; falha do limitador bloqueia IA. Origem armazenada pelo limitador como hash, sem texto da pergunta. Chamadas são consumo da plataforma, não inventam tenant nem adulteram consumo de clientes; diagnóstico disponível nos registros do Gateway.
- Remoção de dependência entre chamadas RPC: catálogo e FAQ compartilham helper server-only.

## Evidências verificadas
- 32 testes passaram (adesão, CEP, planos, limites de fotos, pagamento e webhook).
- Regressão de navegação: o mock legado foi atualizado com a exportação de Financeiro já existente, sem permitir sua execução ou acesso à rede; os oito itens diretos e a identidade do tenant foram preservados.
- Preview: CEP real `01001-000` retornou Praça da Sé, Sé, São Paulo/SP; número/complemento continuaram editáveis e a minuta refletiu o endereço.
- Preview: pergunta real sobre armazenamento de vídeos recebeu resposta de IA baseada nos planos ativos: links externos, sem armazenamento de arquivos, política vigente de 1 minuto.
- Desktop/celular: capturas revisadas; ajuste de quebra da navegação pública no celular, sem modificar menu autenticado.
- Nenhuma nova compra, empresa, conta ou mensagem a cliente foi criada para verificar CEP/FAQ.

## Menor lacuna
O owner informou o número comercial em resposta à pergunta pendente. `/planos` agora oferece “Falar pelo WhatsApp” junto ao FAQ, com código do Brasil e mensagem comercial pré-preenchida. O visitante decide enviar; nenhuma mensagem automática ou integração Meta foi adicionada. Nenhum contato de tenant foi modificado. Continuidade: documentos acima e commit fb7727af; a única lacuna desta entrega é publicar a atualização para disponibilizar o botão no domínio público.

Verificação do complemento: seis testes de contato/FAQ/planos passaram; Playwright confirmou botão visível, destino `wa.me` com o número aprovado e abertura separada, no desktop e no celular sem rolagem horizontal. Nenhuma mensagem foi enviada. Regressão Round56 completa passou com JSDOM temporário; menus e permissões intactos. Preview com build OK.