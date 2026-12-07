import * as React from "react";
import { Body, Button, Container, Head, Heading, Hr, Html, Link, Preview, Section, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props {
  nome?: string;
  empresa?: string;
  plano?: string;
  valor?: string;
  protocolo?: string;
  contratoUrl?: string;
  acesso?: "criar" | "entrar" | "pendente";
  acessoUrl?: string;
}

const ACCESS = {
  criar: {
    text: "Para começar, crie sua senha de acesso. Você será o primeiro administrador da sua empresa na plataforma.",
    button: "Criar minha senha",
  },
  entrar: {
    text: "Seu e-mail já tem uma conta na plataforma. Entre com ela para ativar o painel da sua empresa.",
    button: "Entrar na plataforma",
  },
  pendente: {
    text: "Nossa equipe vai concluir a liberação do seu acesso e falar com você por este e-mail.",
    button: "",
  },
} as const;

const BoasVindasEmail = ({
  nome = "",
  empresa = "",
  plano = "",
  valor = "",
  protocolo = "",
  contratoUrl = "#",
  acesso = "criar",
  acessoUrl = "#",
}: Props) => {
  const step = ACCESS[acesso] ?? ACCESS.criar;
  return (
    <Html lang="pt-BR" dir="ltr">
      <Head />
      <Preview>Sua assinatura do Real One está ativa — contrato e acesso</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>REAL ONE</Text>
          <Heading style={h1}>Bem-vindo(a) ao Real One</Heading>
          <Text style={p}>
            {nome ? `Olá, ${nome}.` : "Olá."} Recebemos o pagamento e a assinatura
            {empresa ? ` de ${empresa}` : ""} está ativa. Obrigado por escolher o Real One.
          </Text>

          <Section style={box}>
            {plano ? <Text style={row}>Plano: <strong>{plano}</strong>{valor ? ` — ${valor}` : ""}</Text> : null}
            {protocolo ? <Text style={row}>Protocolo: <strong>{protocolo}</strong></Text> : null}
          </Section>

          <Text style={p}>{step.text}</Text>
          {step.button ? (
            <Button href={acessoUrl} style={btn}>
              {step.button}
            </Button>
          ) : null}
          {acesso === "criar" ? (
            <Text style={small}>
              Este link é pessoal e expira. Se ele não abrir mais, acesse realone.com.br/auth, clique em
              “Esqueci a senha” e informe este mesmo e-mail.
            </Text>
          ) : null}

          <Hr style={hr} />
          <Text style={p}>
            A cópia do contrato que você aceitou está disponível em PDF, com o registro de data, hora e
            versão do aceite.
          </Text>
          <Link href={contratoUrl} style={link}>
            Baixar o contrato em PDF
          </Link>
          <Text style={small}>Guarde este e-mail: o link do contrato é exclusivo da sua contratação.</Text>

          <Hr style={hr} />
          <Text style={footer}>Real One — plataforma de gestão e tecnologia com IA para imobiliárias.</Text>
        </Container>
      </Body>
    </Html>
  );
};

export const template = {
  component: BoasVindasEmail,
  subject: "Bem-vindo(a) ao Real One — seu contrato e seu acesso",
  displayName: "Boas-vindas da contratação",
  previewData: {
    nome: "Maria Souza",
    empresa: "Imobiliária Horizonte",
    plano: "Básico",
    valor: "R$ 97/mês",
    protocolo: "RO-20261207-ABC234",
    contratoUrl: "https://example.test/contrato.pdf",
    acesso: "criar",
    acessoUrl: "https://example.test/criar-senha",
  },
} satisfies TemplateEntry;

const main = { backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" };
const container = { padding: "32px 28px", maxWidth: "560px" };
const brand = { color: "#0b3a3a", fontSize: "12px", fontWeight: 700, letterSpacing: "0.2em", margin: "0 0 16px" };
const h1 = { color: "#0b3a3a", fontSize: "24px", margin: "0 0 12px" };
const p = { color: "#4b5563", fontSize: "14px", lineHeight: "1.6", margin: "0 0 16px" };
const box = { backgroundColor: "#f5f3ee", borderRadius: "8px", padding: "12px 16px", margin: "0 0 20px" };
const row = { color: "#1f2937", fontSize: "14px", margin: "4px 0" };
const btn = {
  backgroundColor: "#0b3a3a",
  color: "#ffffff",
  padding: "12px 22px",
  borderRadius: "6px",
  textDecoration: "none",
  fontSize: "14px",
  display: "inline-block",
};
const link = { color: "#0b3a3a", fontSize: "14px", fontWeight: 700, textDecoration: "underline" };
const small = { color: "#6b7280", fontSize: "12px", margin: "16px 0 0", lineHeight: "1.5" };
const hr = { borderColor: "#e5e7eb", margin: "24px 0 16px" };
const footer = { color: "#9ca3af", fontSize: "12px" };
