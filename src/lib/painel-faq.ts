// FAQ do painel da empresa: respostas escritas a partir do que o sistema realmente faz.
// Ao mudar um recurso do painel, atualize aqui a resposta correspondente.
export interface TopicoFaq { id: string; categoria: string; pergunta: string; resposta: string; palavras: string }

export const FAQ_PAINEL: readonly TopicoFaq[] = [
  // Primeiros passos
  { id: "comecar", categoria: "Primeiros passos", pergunta: "Acabei de contratar. O que devo fazer primeiro?", palavras: "inicio começar boas-vindas etapas configurar ordem",
    resposta: "Abra o menu Configurações e siga as quatro etapas, nesta ordem: 1) preencher os dados cadastrais; 2) definir o endereço do site (pronto ou domínio próprio); 3) configurar usuários e permissões; 4) personalizar o site no Construtor de site. O sininho no alto da tela mostra o que ainda falta. Com as quatro etapas concluídas, ele passa a indicar o próximo passo: cadastrar seu primeiro imóvel." },
  { id: "sininho", categoria: "Primeiros passos", pergunta: "Para que serve o sininho no alto da tela?", palavras: "avisos alerta notificacao pendencia sino",
    resposta: "O sininho lista as configurações que ainda faltam (dados cadastrais, domínio, usuários e permissões, site). O número em vermelho é a quantidade de pendências. Clique em um aviso para ir direto à tela correspondente. Quando tudo estiver concluído e ainda não houver imóveis, ele mostra o aviso “Cadastre seu primeiro imóvel”." },
  { id: "dispositivos", categoria: "Primeiros passos", pergunta: "Funciona no celular ou tem aplicativo?", palavras: "celular smartphone tablet app aplicativo instalar loja android iphone responsivo",
    resposta: "Sim! O Real One é 100% web e responsivo, adaptando-se perfeitamente a smartphones, tablets e computadores diretamente pelo navegador, sem precisar instalar nada das lojas de aplicativos." },
  { id: "senha", categoria: "Primeiros passos", pergunta: "Esqueci minha senha. Como recupero o acesso?", palavras: "senha esqueci recuperar redefinir login acesso entrar",
    resposta: "Na tela de acesso da sua imobiliária, clique em “Esqueci a senha”, informe seu e-mail e siga o link recebido para criar uma nova senha. Depois, volte à tela de acesso e entre normalmente." },

  // Configurações
  { id: "dados-cadastrais", categoria: "Configurações", pergunta: "Onde informo os dados da imobiliária ou do corretor?", palavras: "cadastro empresa corretor cnpj cpf creci razao social whatsapp email contato endereço dados",
    resposta: "Em Configurações › Dados cadastrais. Escolha o tipo (imobiliária ou corretor autônomo) e informe nome ou razão social, CPF ou CNPJ, CRECI e UF, e-mail e WhatsApp de contato, telefone, responsável e endereço comercial (preenchido pelo CEP). A tela abre com o que foi informado na contratação; confira e salve para concluir a primeira etapa. Somente o administrador pode alterar." },
  { id: "dominio", categoria: "Configurações", pergunta: "Como conecto o domínio da minha imobiliária?", palavras: "dominio endereço site dns cname txt registro conectar www registro.br",
    resposta: "Em Configurações › Domínio, em “Já tenho um domínio”, digite o endereço (ex.: suaimobiliaria.com.br) e clique em “Identificar meu domínio”. O painel informa em qual empresa o domínio está hospedado (por exemplo, Registro.br, Cloudflare, GoDaddy, HostGator ou Locaweb) e oferece um atalho para entrar nela. Só depois dessa identificação a tela mostra o passo a passo da conexão, já com o nome do seu provedor. Em “Continuar com este domínio”, a tela mostra os registros que devem ser criados no provedor do seu domínio (por exemplo, o Registro.br): um TXT que comprova a propriedade (o nome começa com “_realone”) e um CNAME que aponta o endereço com “www” para a plataforma. O site fica sempre no endereço com “www”: se você digitar o domínio sem “www”, o painel cadastra com “www” e mostra o redirecionamento que deve ser criado no provedor para o endereço sem “www”. Quando a Cloudflare é identificada, a tela apresenta o caminho específico: o CNAME do “www” em DNS › Records, um registro A temporário na raiz com 192.0.2.1 e proxy ativado, e a regra em Rules › Redirect Rules para encaminhar o endereço sem “www” sem perder a página ou os parâmetros. Depois de publicá-los, a tela acompanha a verificação e a emissão do certificado de segurança (SSL) automaticamente; o botão de verificação permite atualizar na hora. Para recomeçar, abra “Acompanhar um domínio já cadastrado”, clique em “Remover” e confirme: um domínio que ainda não estava no ar sai da lista na hora e pode ser cadastrado de novo. Se preferir não mexer nisso agora, use o endereço pronto." },
  { id: "endereco-pronto", categoria: "Configurações", pergunta: "Não tenho domínio. Como coloco meu site no ar?", palavras: "endereço pronto sem dominio subdominio realone nome comercial disponibilidade criar site no ar",
    resposta: "Em Configurações › Domínio, escolha “Quero um endereço pronto”. Digite seu nome comercial e clique em “Ver disponibilidade”. Se o nome estiver livre, o endereço será nome.realone.com.br; se já estiver em uso, a tela sugere alternativas parecidas. Ao confirmar, o endereço fica disponível para a sua empresa, a etapa 2 dos primeiros passos é concluída e o botão “Abrir meu site” é liberado. Você não precisa configurar nada fora do painel, e pode conectar um domínio próprio depois." },
  { id: "dominio-tempo", categoria: "Configurações", pergunta: "Publiquei os registros do domínio e ainda não funcionou. É normal?", palavras: "dns propagacao demora aguardando ssl certificado pendente",
    resposta: "Sim. A propagação de registros DNS e a emissão do certificado podem levar de alguns minutos a algumas horas. A verificação continua no servidor mesmo que você saia da tela. Se o status não mudar, confira se os registros foram criados exatamente como exibidos e, persistindo, abra um chamado no menu Suporte." },
  { id: "email-dominio", categoria: "Configurações", pergunta: "A plataforma fornece contas de e-mail com o meu domínio?", palavras: "email caixa postal mx google workspace microsoft zoho",
    resposta: "Não. A plataforma não fornece serviço de e-mail. Suas contas de e-mail continuam no serviço que você já usa — ou em um de sua escolha, como Google Workspace, Microsoft 365 ou Zoho. Ao conectar o domínio, preserve os registros de e-mail (MX, SPF, DKIM e DMARC): só o endereço do site é apontado para a plataforma." },
  { id: "construtor", categoria: "Configurações", pergunta: "Como monto o site da imobiliária?", palavras: "construtor site modelo template paleta cores logo capa publicar",
    resposta: "Em Configurações › Construtor de site, siga as 7 etapas: modelo, identidade (nome, logo e ícone), capa, menu, rodapé e contatos, aviso sobre e-mail e, por fim, prévia e publicação. Há 6 modelos prontos (Minimalista, Exclusive, Urbano, Busca em destaque, Editorial e Clássico) e 6 paletas de cores, além de uma cor de destaque livre. A prévia ao lado mostra o resultado enquanto você edita, em computador, tablet e celular." },
  { id: "construtor-publicar", categoria: "Configurações", pergunta: "O que eu altero no construtor já aparece no site?", palavras: "publicar rascunho previa salvar no ar visitantes",
    resposta: "Não. As alterações ficam salvas como rascunho e só aparecem para os visitantes quando você clica em publicar na última etapa e confirma. Enquanto o site não tiver sido publicado pela primeira vez, quem acessa o endereço vê uma página informando que o site está em configuração." },

  // Imóveis
  { id: "imovel-cadastro", categoria: "Imóveis", pergunta: "Como cadastro um imóvel?", palavras: "imovel cadastrar novo anuncio cep endereço fotos preço",
    resposta: "No menu Imóveis, clique em novo imóvel e preencha título, tipo, situação, preço, descrição, lazer e diferenciais. Ao informar o CEP, o endereço é preenchido automaticamente. Envie as fotos, arraste para definir a ordem e salve. O imóvel passa a aparecer no site conforme a situação escolhida." },
  { id: "imovel-fotos", categoria: "Imóveis", pergunta: "Quantas fotos e imóveis posso cadastrar?", palavras: "limite fotos imoveis plano quantidade usuarios",
    resposta: "Os limites dependem do plano contratado: quantidade de usuários, de imóveis e de fotos por imóvel. Ao atingir um limite, o sistema avisa na hora do cadastro. Os limites de cada plano estão na página de planos." },
  { id: "imovel-video", categoria: "Imóveis", pergunta: "Posso colocar vídeo no imóvel?", palavras: "video youtube vimeo link",
    resposta: "Sim, por endereço: informe no cadastro do imóvel o link do vídeo publicado no YouTube ou no Vimeo. O arquivo de vídeo não é enviado para a plataforma." },
  { id: "imovel-destaque", categoria: "Imóveis", pergunta: "Como escolho os imóveis em destaque na página inicial?", palavras: "destaque home pagina inicial seis",
    resposta: "No cadastro do imóvel, marque-o como destaque. A página inicial comporta até 6 imóveis em destaque; ao tentar marcar o sétimo, o sistema pede que você remova um antes." },

  // CRM
  { id: "crm-funil", categoria: "CRM", pergunta: "Como funciona o funil do CRM?", palavras: "crm funil kanban etapas leads clientes arrastar",
    resposta: "O CRM organiza os leads em etapas: Novo, Conversando, Visita, Proposta, Negócio Fechado, Perdido e Descartado. Cada lead é um cartão que você move de etapa conforme o atendimento avança. Ao abrir o cartão, você vê os dados, o histórico e a próxima ação." },
  { id: "crm-novo", categoria: "CRM", pergunta: "De onde vêm os leads e como cadastro um manualmente?", palavras: "lead novo manual origem site formulario landing page",
    resposta: "Os leads chegam automaticamente pelos formulários do site e das landing pages, e você também pode cadastrar um manualmente em “Novo lead”, informando nome, telefone/WhatsApp, origem e, se quiser, e-mail, observações e o corretor responsável. É preciso confirmar que o contato autorizou ser contatado pela imobiliária." },
  { id: "crm-atividade", categoria: "CRM", pergunta: "Como registro um atendimento ou uma visita?", palavras: "atendimento ligacao whatsapp email visita reuniao historico registrar interacao",
    resposta: "Abra o lead e registre a interação escolhendo o tipo — ligação, WhatsApp, e-mail, visita, reunião ou outros — e descrevendo o que aconteceu. Tudo fica no histórico do lead. São esses registros que alimentam os indicadores da Gestão Equipe." },
  { id: "crm-proxima", categoria: "CRM", pergunta: "O que é a próxima ação?", palavras: "proxima acao tarefa agendar lembrete data hora",
    resposta: "É o compromisso seguinte com o cliente: escolha o tipo, a data e a hora. Ao concluir, a tarefa vai para o histórico. A próxima ação pode ser agendada para até 6 meses à frente." },
  { id: "crm-corretor", categoria: "CRM", pergunta: "Como passo um lead para outro corretor?", palavras: "reatribuir corretor responsavel carteira transferir",
    resposta: "Administradores e gerentes podem escolher o corretor responsável ao cadastrar o lead ou reatribuí-lo depois, na ficha do lead. O corretor vê os leads da própria carteira." },

  // Gestão Equipe
  { id: "equipe-indicadores", categoria: "Gestão Equipe", pergunta: "De onde vêm os números da Gestão Equipe?", palavras: "desempenho indicadores corretor planilha follow relatorio graficos",
    resposta: "Dos dados do próprio CRM, sem planilha: clientes, atendimentos e visitas registrados. A tela mostra clientes atendidos, visitas no período, clientes quentes, mornos e frios, clientes sem atendimento, data do último atendimento e da última visita, o imóvel de interesse e o VGV dos clientes quentes, em tabela e em gráficos por corretor e da equipe." },
  { id: "equipe-temperatura", categoria: "Gestão Equipe", pergunta: "Como defino se um cliente é quente, morno ou frio?", palavras: "temperatura quente morno frio marcar classificacao ficha",
    resposta: "O corretor marca a temperatura na ficha do cliente, no CRM: abra o lead e clique em Quente, Morno ou Frio (clique de novo na opção marcada para removê-la). A marcação fica registrada no histórico e alimenta a Gestão Equipe. Clientes ativos sem marcação aparecem como “Não marcada”; negócios fechados, perdidos ou descartados não entram na temperatura." },
  { id: "equipe-visao", categoria: "Gestão Equipe", pergunta: "O corretor vê os números dos colegas?", palavras: "visao corretor administrador gerente carteira permissao",
    resposta: "Não. Administradores e gerentes veem todos os corretores e a comparação da equipe. O corretor vê apenas os dados da própria carteira." },
  { id: "usuarios", categoria: "Gestão Equipe", pergunta: "Como cadastro um usuário da equipe?", palavras: "usuario novo convite corretor gerente equipe acesso permissao",
    resposta: "Em Gestão Equipe › Usuários, clique em “Novo usuário” e informe nome, e-mail, a permissão e o perfil de acesso. A pessoa recebe um e-mail e define a própria senha. A quantidade de usuários segue o limite do seu plano." },
  { id: "permissoes", categoria: "Gestão Equipe", pergunta: "Como defino o que cada pessoa pode acessar?", palavras: "permissoes perfil acesso modulo restringir",
    resposta: "Em Gestão Equipe › Permissões ficam os perfis de acesso, com o que cada perfil pode ver e fazer em cada módulo. Você pode usar os perfis prontos ou criar os seus e depois escolher o perfil de cada usuário." },

  // Marketing
  { id: "pixels", categoria: "Marketing", pergunta: "Como instalo o Meta Pixel, o Google Tag Manager ou o Google Analytics?", palavras: "pixel meta facebook gtm ga4 analytics rastreamento tag codigo",
    resposta: "Em Marketing › Pixels e métricas, informe o código de cada ferramenta (Meta Pixel, Google Tag Manager e Google Analytics 4) e salve. Ele passa a valer em todas as páginas públicas do site e pode ser desativado quando quiser." },
  { id: "campanhas", categoria: "Marketing", pergunta: "O que faço em Campanhas?", palavras: "campanha anuncio criativo arte copy texto ia inteligencia artificial",
    resposta: "Em Marketing › Campanhas você escolhe um imóvel e prepara a campanha: finalidade, destino e formato, as artes e o texto do anúncio, com sugestão de texto gerada por inteligência artificial para você revisar. A publicação do anúncio é feita por você na plataforma de anúncios." },
  { id: "landing", categoria: "Marketing", pergunta: "O que é uma landing page e como crio uma?", palavras: "landing page pagina captura lead anuncio slug",
    resposta: "É uma página de captura dedicada a um imóvel, ideal para anúncios. Em Marketing › Landing pages, escolha o imóvel, defina o título, o endereço da página e, se quiser, subtítulo e texto de apresentação (com sugestão por IA). Os contatos enviados pela página entram no CRM como leads." },

  // Blog
  { id: "blog", categoria: "Blog", pergunta: "Como publico um artigo no blog?", palavras: "blog artigo post publicar texto noticia",
    resposta: "No menu Blog, crie um novo post com título, endereço, resumo e conteúdo. Ele só aparece no site quando você marca a opção “Publicado” e salva; desmarque para tirá-lo do ar." },

  // Simulação SFH
  { id: "sfh", categoria: "Simulação SFH", pergunta: "Como faço uma simulação de financiamento para o cliente?", palavras: "simulacao financiamento sfh taxa banco parcela cet pdf mcmv minha casa",
    resposta: "No menu Simulação SFH, informe o valor do imóvel, a entrada e o prazo, e escolha o banco/linha ou digite uma taxa manual. Você pode ajustar seguros e tarifa mensal. Com o nome do cliente preenchido, gere o PDF com o custo efetivo total (CET) para enviar a ele." },
  { id: "sfh-taxas", categoria: "Simulação SFH", pergunta: "De onde vêm as taxas da simulação?", palavras: "taxas banco central atualizacao faixas minha casa minha vida renda",
    resposta: "As taxas de mercado são consultadas no Banco Central e atualizadas automaticamente; a tela mostra as últimas atualizações. As faixas do Minha Casa Minha Vida (renda, taxa, teto do imóvel, prazo e percentual financiado) podem ser cadastradas e ajustadas por você." },

  // Dashboard
  { id: "dashboard", categoria: "Dashboard", pergunta: "O que o Dashboard mostra?", palavras: "dashboard painel inicio indicadores graficos funil alertas",
    resposta: "Uma visão geral da operação: indicadores principais, evolução dos leads nos últimos meses, funil de vendas e alertas e insights sobre o que precisa de atenção. Enquanto houver configurações pendentes, o Dashboard também mostra a mensagem de boas-vindas com o atalho para Configurações." },

  // Suporte e plano
  { id: "suporte", categoria: "Suporte e plano", pergunta: "Como falo com o suporte?", palavras: "suporte ajuda chamado duvida problema contato atendimento",
    resposta: "No menu Suporte, escolha o assunto, descreva sua dúvida e envie. O chamado segue por e-mail para a equipe do Real One com a identificação da sua imobiliária, e a resposta chega no e-mail da sua conta." },
  { id: "plano", categoria: "Suporte e plano", pergunta: "Como funciona a cobrança do meu plano?", palavras: "plano assinatura pagamento mensalidade cobranca cartao contrato",
    resposta: "O plano é uma assinatura mensal, cobrada no cartão informado na contratação. O contrato aceito na adesão fica disponível pelo link enviado no e-mail de boas-vindas. Para mudar de plano ou tratar de cobrança, abra um chamado no menu Suporte." },
];

const SEM_PESO = new Set(["a", "o", "e", "de", "do", "da", "dos", "das", "em", "no", "na", "um", "uma", "que", "como", "para", "por", "com", "os", "as", "meu", "minha", "eu", "se", "ou"]);
export function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
const palavrasDe = (texto: string) => normalizarBusca(texto).split(/[^a-z0-9]+/).filter(Boolean);

/** Busca por associação: cada termo digitado casa com o começo de palavras da pergunta, das palavras-chave ou da resposta. */
export function buscarFaq(consulta: string, topicos: readonly TopicoFaq[] = FAQ_PAINEL): TopicoFaq[] {
  const termos = palavrasDe(consulta).filter((t) => t.length >= 2 && !SEM_PESO.has(t));
  if (termos.length === 0) return [...topicos];
  return topicos
    .map((topico) => {
      const campos = [[palavrasDe(topico.pergunta), 3], [palavrasDe(`${topico.palavras} ${topico.categoria}`), 2], [palavrasDe(topico.resposta), 1]] as const;
      let pontos = 0;
      for (const termo of termos) {
        const melhor = campos.reduce((m, [palavras, peso]) => (palavras.some((p) => p.startsWith(termo)) ? Math.max(m, peso) : m), 0);
        pontos += melhor;
      }
      return { topico, pontos };
    })
    .filter((r) => r.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos)
    .map((r) => r.topico);
}
