// Dados cadastrais da empresa ou do corretor: formato único usado pelo formulário, pelo servidor e pelos primeiros passos.
import { z } from "zod";

export const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"] as const;

const so = (v: string) => v.replace(/\D/g, "");
const texto = (max: number) => z.string().trim().max(max);

export const cadastroEmpresaSchema = z.object({
  tipo: z.enum(["pf", "pj"]),
  nome: texto(160).min(3, "Informe o nome completo ou a razão social."),
  nomeComercial: texto(160),
  documento: z.string().transform(so),
  creci: texto(20).min(2, "Informe o CRECI."),
  creciUf: z.enum(UFS, { message: "Escolha a UF do CRECI." }),
  email: z.string().trim().toLowerCase().email("Informe um e-mail de contato válido.").max(160),
  whatsapp: z.string().transform(so).refine((v) => v.length === 10 || v.length === 11, "Informe o WhatsApp com DDD."),
  telefone: z.string().transform(so).refine((v) => v.length === 0 || v.length === 10 || v.length === 11, "Informe o telefone com DDD."),
  responsavel: texto(160),
  endereco: z.object({ cep: z.string().transform(so).refine((v) => v.length === 0 || v.length === 8, "Informe o CEP com 8 dígitos."), rua: texto(160), numero: texto(20), complemento: texto(80), bairro: texto(120), cidade: texto(120), uf: texto(2) }),
}).superRefine((c, ctx) => {
  const esperado = c.tipo === "pf" ? 11 : 14;
  if (c.documento.length !== esperado) ctx.addIssue({ code: "custom", path: ["documento"], message: c.tipo === "pf" ? "Informe o CPF com 11 dígitos." : "Informe o CNPJ com 14 dígitos." });
});

export type CadastroEmpresa = z.infer<typeof cadastroEmpresaSchema>;

export const CADASTRO_VAZIO: CadastroEmpresa = {
  tipo: "pj", nome: "", nomeComercial: "", documento: "", creci: "", creciUf: "SP", email: "", whatsapp: "", telefone: "", responsavel: "",
  endereco: { cep: "", rua: "", numero: "", complemento: "", bairro: "", cidade: "", uf: "" },
};

/** O passo "Dados cadastrais" só conta como concluído com identificação, CRECI, e-mail e WhatsApp válidos. */
export function cadastroCompleto(cadastro: unknown): boolean {
  return cadastroEmpresaSchema.safeParse(cadastro).success;
}
