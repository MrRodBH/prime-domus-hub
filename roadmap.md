# Roadmap — nova metodologia de sites e estado zero

## Fase 1 — Reset total (estado zero)
- [x] Owner removeu na Cloudflare os registros A (raiz e www) e a Page Rule de rmprimeimoveis.com.br
- [x] Inventário do que existe: 77 empresas (RM Prime + 76 de teste interno), 4 domínios, 59 arquivos, 5 contas de acesso, ~47 mil registros de log
- [x] Decisões do owner: apagar sem cópia; manter só o login rodolfovaz882@gmail.com; nada do SaaS é alterado
- [x] Apagadas as 77 empresas e todos os seus dados (imóveis, leads, corretores, blog, site, campanhas, CRM, configurações)
- [x] Apagados os logs: conexão de domínio, auditoria, eventos do sistema, envios de e-mail
- [x] Apagados os 59 arquivos enviados (fotos de imóveis e imagens do site)
- [x] Apagadas as 4 outras contas de acesso
- [x] Removidos os 2 registros de rmprimeimoveis.com.br na Cloudflare do Real One
- [x] Removido o atalho temporário da RM Prime; Super Admin conferido vazio no preview (0 empresas, 2 planos)
- [x] Owner removeu rmprimeimoveis.com.br e www em Project Settings → Domains e publicou
- [x] Textos fixos da RM Prime removidos das páginas públicas (capa, depoimentos, títulos, cabeçalho, rodapé, WhatsApp)

## Fase 2 — Motor de templates e construtor simplificado
- [x] 2.1 Seis modelos nativos: Minimalista, Exclusive, Urbano, Busca em destaque, Editorial e Clássico — conferidos no navegador (computador e celular)
- [x] 2.2 Seis paletas prontas + cor de destaque livre; regra do banco aceita os novos modelos/paletas e recusa valores inválidos (conferido)
- [x] 2.3 Construtor em 7 etapas (modelo, identidade, capa, menu, rodapé e contatos, aviso de e-mail, prévia e publicação) com prévia ao vivo — tela construída
- [ ] 2.3 Testar o construtor de ponta a ponta (salvar, enviar imagens, publicar) com uma empresa de teste — não há empresa cadastrada; fazer junto com a Fase 3
- [x] 2.4 Tela pública "site em configuração" para empresa que ainda não publicou — construída; conferir com a empresa de teste da Fase 3
- [ ] Páginas internas (Imóveis, Sobre, Contato, Lançamentos) seguem a paleta e o topo/rodapé do modelo, mas o miolo ainda usa o layout único anterior

## Fase 3 — Preparação da contratação real
- [x] 3.1 Cupom de teste: dispensado — o Stripe está em modo de teste, o cartão de teste 4242 4242 4242 4242 não gera cobrança real; campo de cupom exigiria mudar o pagamento do SaaS (vedado pela governança)
- [x] 3.2 Integridade conferida no site publicado: /planos e /contratar abrem, plano Básico (R$ 97/mês) ligado ao Stripe, aviso do Stripe recusa chamada sem assinatura, 26 testes de contrato e pagamento passam
- [ ] 3.3 Envio de e-mails configurado em notify.realone.com.br (remetente "Real One" <noreply@realone.com.br>); aguarda a verificação do DNS para conferir o envio real do e-mail de boas-vindas. Pendente: modelos "definir senha", "senha alterada" e "novo lead" ainda citam RM Prime Imóveis
- [ ] 3.4 Não conferido: cadastro do endereço de avisos no painel do Stripe (a chave não permite leitura); o plano Avançado ainda não tem preço e não pode ser contratado
## Fase 4 — Jornada do novo cliente (executada pelo owner): contratação, primeiro acesso, site, domínio, publicação
## Fase 5 — Validação no Super Admin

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

## Fase 4 — ajustes pedidos pelo owner em 2026-12-08 (painel da empresa)
- [x] Menu na nova ordem (10 módulos) com Campanhas/Landing pages em Marketing, Usuários/Permissões em Gestão Equipe e Domínio/Construtor em Configurações
- [x] Configurações › Primeiros passos, faixa de boas-vindas e sininho de avisos
- [x] Gestão Equipe analítica a partir do CRM (sem planilha), FAQ com busca e Suporte por e-mail
- [x] Temperatura do cliente marcada à mão pelo corretor na ficha do lead (resposta do owner; substitui a regra automática) — marcação na ficha não conferida no navegador (empresa sem leads)
- [x] Painel real e prévia do construtor conferidos com um usuário de teste temporário (já removido)
- [ ] Owner: criar a caixa suporte@realone.com.br antes de usar o Suporte
- [x] Configurações › Dados cadastrais como 1º passo (4 etapas no sininho e nas boas-vindas)
- [x] Etapa 4.1 (painel): Configurações › Domínio com duas opções — endereço pronto (nome comercial → disponibilidade → sugestões) e domínio próprio; endereço pronto conclui o passo 2 — regras testadas; tela não conferida no navegador com usuário real
- [x] Etapa 4.1 (ativação, Cloudflare): encaminhador atualizado publicado e regra *.realone.com.br ligada; realone.com.br, www, origin e sites excluídos — site de vendas conferido após a mudança
- [x] Etapa 4.1 (owner): registro curinga no DNS criado e app publicado
- [x] Etapa 4.1: botão "Abrir meu site" liberado e conferido no painel com empresa de teste (removida)
- [ ] Etapa 4.1 (owner): publicar o app para valer a nova conexão do encaminhador pelo endereço oficial; depois testar um endereço pronto aberto na internet
- [ ] Etapa 4.1 (pendente de decisão): identificação da empresa na URL do painel acompanhar o endereço; endereço pronto redirecionar para o domínio próprio quando este estiver ativo
- [x] Passo 4 dos primeiros passos só conclui quando o cliente publica pelo construtor — conferido no painel com empresa de teste (removida)
- [x] Domínio próprio: painel identifica o provedor onde o domínio está hospedado e pré-preenche a solicitação — regra testada; consulta real não conferida no preview (o ambiente de teste não acessa DNS público)
- [x] Decisão do owner (2026-12-09): conexão em um clique pelo padrão aberto Domain Connect, sem Entri; roteiro em docs/operations/DOMAIN_CONNECT_ROLLOUT.md
- [x] Domain Connect 1: registro de verificação passa a se chamar `_realone` (novas solicitações e novos TXT)
- [x] Domain Connect 2: endereço principal em `www`; painel mostra o redirecionamento do endereço sem www a criar no provedor — regras testadas; redirecionamento não é feito pela plataforma
- [ ] Domain Connect 3: chave de assinatura, modelo de registros e testes no editor oficial
- [ ] Domain Connect 4 (owner): enviar o modelo ao repositório oficial e pedir a liberação em cada provedor
- [ ] Domain Connect 5: botão "Conectar automaticamente" ligado ao fluxo atual e homologação com domínio real
- [ ] Etapa 4.3: redes conectadas (Meta, Google, TikTok, LinkedIn), campanhas simplificadas e painel de KPIs
- [ ] Etapa 4.4: homologação integrada da jornada
- [ ] Slug da empresa acompanhar o domínio depois de configurado
- [x] Tela de domínio: termos técnicos removidos do cartão do domínio
- [x] Tela de domínio: prefixo antigo `_rm-prime` trocado por `_realone`

## Endereço do site por plano (2026-12-11)
- [x] Página de planos, resumo da contratação e contrato (cláusula 1.4, versão 2026-12-11.1) informam endereço pronto x domínio próprio — conferido no navegador (computador e celular)
- [x] Plano Básico sem "Domínio próprio"; servidor recusa novo domínio próprio em plano sem o recurso — conferido contra a empresa real
- [x] Painel: Configurações › Domínio conforme o plano; pedido de domínio próprio vai ao suporte
- [ ] Conferir a tela do painel com login de administrador da empresa (aguarda o owner abrir após publicar)
- [ ] Plano Avançado ainda sem preço de cobrança: não pode ser contratado até ser ligado ao Stripe
