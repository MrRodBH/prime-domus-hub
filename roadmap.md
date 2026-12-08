# Roadmap — nova metodologia de sites e estado zero

## Fase 1 — Reset total (estado zero)
- [x] Owner removeu na Cloudflare os registros A (raiz e www) e a Page Rule de rmprimeimoveis.com.br
- [x] Inventário do que existe: 77 empresas (RM Prime + 76 de teste interno), 4 domínios, 59 arquivos, 5 contas de acesso, ~47 mil registros de log
- [ ] Decisão do owner: cópia de segurança antes de apagar (pergunta aberta)
- [ ] Decisão do owner: quais contas de acesso permanecem (pergunta aberta)
- [ ] Apagar todas as empresas e seus dados (imóveis, leads, corretores, blog, site, campanhas, CRM, configurações)
- [ ] Apagar logs: conexão de domínio, auditoria, eventos do sistema, envios de e-mail
- [ ] Apagar arquivos enviados (fotos de imóveis e imagens do site)
- [ ] Remover os registros de rmprimeimoveis.com.br na Cloudflare do Real One (hostnames personalizados)
- [ ] Owner: remover rmprimeimoveis.com.br e www em Project Settings → Domains
- [ ] Remover do código o atalho e os textos fixos da RM Prime; conferir Super Admin vazio no preview
- [ ] Manter: planos comerciais, integração Stripe, perfis de acesso padrão, conta Super Admin

## Fase 2 — 6 templates e paletas
## Fase 3 — Construtor de site simplificado com prévia e publicação
## Fase 4 — Contratação de teste como cliente novo e conexão do domínio
## Fase 5 — Montagem do site RM Prime pelo construtor

## Histórico anterior
- [ ] Roteamento automático por Worker: corrigir validação compartilhada, publicar Real One e homologar antes de qualquer mudança de tráfego; segredo já configurado nos dois ambientes.
- [ ] Domínio www RM Prime: apontamentos corrigidos; aguarda validação da hospedagem e teste de redirecionamento.
- [x] Orientar onde criar token Cloudflare restrito para Workers e zona realone.com.br, sem compartilhar a chave no chat.
- [x] Corrigir GET / no preview sem atribuir uma empresa por padrão — /auth abre com HTTP 200
- [x] Etapa 1a: dashboard operacional (KPIs, 4 gráficos, alertas) no painel da empresa
- [x] Etapa 1b: barra lateral verde RM Prime + Dashboard com nomes reais (aguarda aprovação no preview)
- [x] Etapa 2: CRM (funil Kanban, ficha, histórico, próxima ação) — aguarda aprovação no preview
- [x] Etapa 3: Imóveis (aguarda aprovação no preview)
- [ ] Ajustar tela do Blog do painel ao original RM Prime
- [x] Etapa 4b: Campanhas — lista/formulário, 2 cadastros, 5 artes, copy com IA e gravação verificados no preview; roteiro com IA implementado, teste pendente
- [ ] Complemento de Campanhas: geração de imagens, vídeo e publicação Meta — não implementados nesta entrega
- [ ] Etapa 4: Módulos de apoio
- [x] SaaS Etapa 1: destravar Financeiro, Consumo e Atendimento
- [x] SaaS Etapa 3: tela de domínios simplificada
- [x] SaaS Etapa 2: Financeiro e Consumo completos
- [x] SaaS Etapa 4: dashboard com gráficos ricos e IA
- [x] Importar campanhas e landing page
- [x] Parte 4c: Marketing (Meta Pixel ativo, GTM e GA4)
- [x] Parte 5b: Simulação SFH (taxas e faixas MCMV)
- [x] Parte 5c: Usuários
- [x] Parte 5d: Follow CRs (envio de planilha semanal, KPIs, gráficos, comparação e alertas)
- [x] Homologar IA do Real One no preview — análise real e indicadores conferidos; evidência em docs/delivery/REALONE-AI-homologation-2026-12-05.md
- [ ] Convites de acesso aos 4 corretores (aguarda autorização do owner)
- [x] Contratação etapa 1: formulário de adesão (PF/PJ, CRECI + UF) e minuta do contrato com aceite registrado em /contratar
- [x] Contratação etapa 1: % de disponibilidade do contrato definido em 99% (a hospedagem não publica garantia formal)
- [x] Contratação etapa 2: pagamento recorrente (Stripe) após o aceite — pagamento aberto de ponta a ponta no preview com a chave de teste
- [ ] Stripe: a chave atual é de teste; trocar pela chave de produção antes de vender
- [x] Contratação etapa 3: confirmação do pagamento (aviso assinado da Stripe + conferência na página de pagamento), criação automática da empresa/assinatura/convite do primeiro Admin, contrato em PDF por link e e-mail de boas-vindas — peças verificadas isoladamente no preview
- [ ] Contratação etapa 3: compra de teste completa pelo owner (cartão de teste) para conferir empresa criada, e-mail recebido e criação da senha
- [ ] Stripe: cadastrar o endereço de avisos https://realone.com.br/api/public/hooks/stripe e atualizar o segredo de assinatura (owner)
- [ ] E-mail: remetente ainda é o domínio da RM Prime (contato.rmprimeimoveis.com.br, com pendência de DNS); definir remetente do Real One
- [x] Contratação etapa 4: botão de WhatsApp e FAQ com IA em /planos
- [x] Fechar adesão: autopreenchimento ViaCEP, campos corrigíveis e proteção contra respostas atrasadas — consulta real verificada sem nova contratação
- [x] Executar etapa 4: FAQ e assistente público com IA baseados nos planos atuais — resposta real verificada em /planos
- [x] Etapa 4: ativar botão WhatsApp comercial — número informado pelo owner, link manual exclusivo do Real One
- [ ] Contrato: informar razão social completa e CNPJ da contratada; revisão jurídica da minuta
- [x] Demonstração fiel ao painel da empresa (menu de 11 módulos, dashboard e telas com dados fictícios) e tira-dúvidas com IA + WhatsApp — conferida no preview módulo a módulo
- [ ] Demonstração: os 10 módulos além do Dashboard são réplicas somente leitura; revisar com o owner se alguma tela precisa de mais detalhe (ex.: ficha do lead)
