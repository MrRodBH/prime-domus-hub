import * as React from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props { empresa?: string; slug?: string; nome?: string; email?: string; papel?: string; assunto?: string; mensagem?: string; enviado_em?: string }

const ChamadoSuporteEmail = ({ empresa = "Empresa", slug, nome, email, papel, assunto = "Dúvida de uso", mensagem = "", enviado_em }: Props) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Chamado de {empresa}: {assunto}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Novo chamado de suporte</Heading>
        <Section style={card}>
          <Linha rotulo="Empresa" valor={slug ? `${empresa} (${slug})` : empresa} />
          {nome ? <Linha rotulo="Usuário" valor={papel ? `${nome} — ${papel}` : nome} /> : null}
          {email ? <Linha rotulo="Responder para" valor={email} /> : null}
          <Linha rotulo="Assunto" valor={assunto} />
          {enviado_em ? <Linha rotulo="Enviado em" valor={enviado_em} /> : null}
        </Section>
        <Text style={rotuloMensagem}>Mensagem</Text>
        <Text style={mensagemEstilo}>{mensagem}</Text>
        <Hr style={hr} />
        <Text style={rodape}>Enviado pelo menu Suporte do painel. Responda diretamente ao e-mail do usuário indicado acima.</Text>
      </Container>
    </Body>
  </Html>
);

const Linha = ({ rotulo, valor }: { rotulo: string; valor: string }) => (
  <Text style={linha}><strong>{rotulo}:</strong> {valor}</Text>
);

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, Helvetica, sans-serif" };
const container = { margin: "0 auto", padding: "24px", maxWidth: "560px" };
const h1 = { fontSize: "22px", color: "#123f47", margin: "0 0 16px" };
const card = { backgroundColor: "#f6f4ef", borderRadius: "8px", padding: "12px 16px" };
const linha = { fontSize: "14px", color: "#1f2937", margin: "4px 0" };
const rotuloMensagem = { fontSize: "12px", color: "#6b7280", textTransform: "uppercase" as const, letterSpacing: "0.05em", margin: "20px 0 4px" };
const mensagemEstilo = { fontSize: "15px", color: "#111827", lineHeight: "1.6", whiteSpace: "pre-wrap" as const, margin: 0 };
const hr = { borderColor: "#e5e7eb", margin: "24px 0 12px" };
const rodape = { fontSize: "12px", color: "#6b7280" };

export const template: TemplateEntry = {
  component: ChamadoSuporteEmail,
  subject: (data) => `[Suporte] ${data["empresa"] ?? "Empresa"} — ${data["assunto"] ?? "Chamado"}`,
  displayName: "Chamado de suporte",
  previewData: { empresa: "Imobiliária Horizonte", slug: "horizonte", nome: "Ana Souza", email: "ana@exemplo.com.br", papel: "admin", assunto: "Domínio", mensagem: "Publiquei os registros e o status continua aguardando.", enviado_em: "08/12/2026 16:40" },
};
