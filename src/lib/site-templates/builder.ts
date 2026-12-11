// Pure helpers of the website builder: input clean-up and plain-language errors.

const SOCIAL_BASE: Record<string, string> = {
  instagram: "https://www.instagram.com/",
  facebook: "https://www.facebook.com/",
  linkedin: "https://www.linkedin.com/",
  youtube: "https://www.youtube.com/",
};

/** Accepts "@perfil", "perfil" or a pasted address and returns the full https address. */
export function normalizeSocialInput(key: string, raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  if (/^https:\/\//i.test(value)) return value;
  if (/^http:\/\//i.test(value)) return value.replace(/^http:/i, "https:");
  if (/^(www\.)?[a-z0-9-]+\.[a-z.]{2,}\//i.test(value)) return `https://${value}`;
  const base = SOCIAL_BASE[key];
  if (!base) return value;
  const handle = value.replace(/^@/, "");
  if (key === "linkedin") return `${base}company/${handle}`;
  if (key === "youtube") return `${base}@${handle}`;
  return `${base}${handle}`;
}

const FIELD_NAMES: Record<string, string> = {
  instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn", youtube: "YouTube",
  primary_email: "e-mail", primary_phone: "telefone", whatsapp: "WhatsApp", trade_name: "nome da imobiliária",
  default_meta_title: "título", accent_color: "cor de destaque",
};

/** Turns the technical save/publish error into a sentence the person can act on. */
export function builderErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const [code, field = ""] = message.split(":");
  const name = FIELD_NAMES[field] ?? "um dos campos";
  if (code === "configuration_invalid_social_host" || code === "configuration_invalid_url" || code === "configuration_invalid_url_protocol") {
    return `O endereço informado em ${name} não parece válido. Confira e tente de novo.`;
  }
  if (code === "configuration_invalid_email") return "O e-mail informado não parece válido.";
  if (code === "configuration_invalid_phone") return `O número informado em ${name} deve ter apenas números, espaços, parênteses e traços.`;
  if (code === "configuration_too_long") return `O texto de ${name} ficou longo demais. Reduza e tente de novo.`;
  if (code === "configuration_invalid_color") return "A cor escolhida não é válida. Escolha outra cor.";
  if (/revision_conflict|alterada por outra operação/.test(message)) return "O site foi alterado em outra aba ou por outra pessoa. Recarregue a página para continuar.";
  if (/media/.test(code)) return "Uma das imagens não pôde ser usada. Envie a imagem novamente.";
  if (/denied|autoriza|permiss/i.test(message)) return "Sua conta não tem permissão para alterar o site desta empresa.";
  if (message && !/^[a-z0-9_:.-]+$/i.test(message)) return message;
  return "Não foi possível salvar agora. Suas alterações continuam nesta tela; tente novamente.";
}

/** What is still missing before the website can be published. */
export function publishBlockers(snapshot: Record<string, unknown>): string[] {
  const text = (key: string) => (typeof snapshot[key] === "string" ? (snapshot[key] as string).trim() : "");
  const blockers: string[] = [];
  if (!text("trade_name")) blockers.push("Informe o nome da imobiliária (etapa Identidade visual).");
  const pages = snapshot.website_selected_pages;
  if (!Array.isArray(pages) || pages.length === 0) blockers.push("Ative pelo menos uma página no menu (etapa Menu).");
  if (!text("whatsapp") && !text("primary_phone") && !text("primary_email")) blockers.push("Informe pelo menos um contato: WhatsApp, telefone ou e-mail (etapa Rodapé e contatos).");
  return blockers;
}
