// Adhesion form contract shared by the page and the server (client-safe).
import { z } from "zod";
import { BRAZILIAN_STATES, isValidCnpj, isValidCpf, onlyDigits } from "./documents";

const text = (max: number, message: string) => z.string().trim().min(1, message).max(max);
const optionalText = (max: number) => z.string().trim().max(max);
const state = z.enum(BRAZILIAN_STATES, { errorMap: () => ({ message: "Selecione a UF." }) });

export const adhesionSchema = z
  .object({
    planCode: text(80, "Escolha um plano."),
    contractVersion: text(40, "Recarregue a página para ver o contrato atual."),
    personType: z.enum(["pf", "pj"]),
    legalName: text(160, "Informe o nome completo ou a razão social."),
    tradeName: optionalText(160),
    document: text(20, "Informe o CPF ou CNPJ."),
    creci: z
      .string()
      .trim()
      .min(2, "Informe o número do CRECI.")
      .max(20)
      .regex(/^[0-9A-Za-z./-]+$/, "Use apenas letras, números, ponto, barra e hífen."),
    creciUf: state,
    responsibleName: optionalText(160),
    responsibleCpf: optionalText(14),
    email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(255),
    whatsapp: z
      .string()
      .trim()
      .refine((value) => [10, 11].includes(onlyDigits(value).length), "Informe o WhatsApp com DDD."),
    cep: z.string().trim().refine((value) => onlyDigits(value).length === 8, "Informe o CEP."),
    street: text(160, "Informe o endereço."),
    number: text(20, "Informe o número."),
    complement: optionalText(80),
    district: text(100, "Informe o bairro."),
    city: text(100, "Informe a cidade."),
    state,
    accepted: z.literal(true, {
      errorMap: () => ({ message: "É preciso aceitar o contrato para continuar." }),
    }),
  })
  .superRefine((value, ctx) => {
    if (value.personType === "pf") {
      if (!isValidCpf(value.document)) {
        ctx.addIssue({ code: "custom", path: ["document"], message: "CPF inválido." });
      }
      return;
    }
    if (!isValidCnpj(value.document)) {
      ctx.addIssue({ code: "custom", path: ["document"], message: "CNPJ inválido." });
    }
    if (!value.responsibleName) {
      ctx.addIssue({ code: "custom", path: ["responsibleName"], message: "Informe o responsável legal." });
    }
    if (!isValidCpf(value.responsibleCpf)) {
      ctx.addIssue({ code: "custom", path: ["responsibleCpf"], message: "CPF do responsável inválido." });
    }
  });

export type AdhesionInput = z.infer<typeof adhesionSchema>;
export type AdhesionField = keyof AdhesionInput;
export type AdhesionResult =
  | { ok: true; protocol: string; acceptedAt: string; checkoutUrl: string | null }
  | { ok: false; error: string };
