// Server-only: PDF copy of the accepted contract, built from the stored (immutable) wording.
import { CONTRACTOR } from "./contract";

export type ContractPdfInput = {
  protocol: string;
  contractText: string;
  contractVersion: string;
  contractSha256: string;
  acceptedAt: string;
  acceptedIp: string | null;
  email: string;
};

/** The standard PDF fonts only cover Latin-1 plus a few typographic marks. */
export function pdfSafe(text: string): string {
  return text
    .replace(/\u00a0|\u202f/g, " ")
    .replace(/[^\u0020-\u007e\u00a1-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/g, "?");
}

/** Clause headings look like "3. Pagamento"; paragraphs look like "3.1. ...". */
export function isClauseTitle(line: string): boolean {
  return /^\d+\.\s+\S/.test(line) && !/^\d+\.\d/.test(line);
}

export async function buildContractPdf(input: ContractPdfInput): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Contrato ${input.protocol}`);
  pdf.setAuthor(CONTRACTOR.name);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [width, height] = [595.28, 841.89];
  const margin = 56;
  const ink = rgb(0.1, 0.12, 0.14);
  const muted = rgb(0.42, 0.45, 0.5);
  let page = pdf.addPage([width, height]);
  let y = height - margin;

  const write = (text: string, options: { font?: typeof regular; size?: number; color?: typeof ink; gap?: number } = {}) => {
    const font = options.font ?? regular;
    const size = options.size ?? 10;
    const lineHeight = size * 1.45;
    const lines: string[] = [];
    let current = "";
    for (const word of pdfSafe(text).split(/\s+/).filter(Boolean)) {
      const next = current ? `${current} ${word}` : word;
      if (current && font.widthOfTextAtSize(next, size) > width - margin * 2) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    }
    if (current) lines.push(current);
    for (const line of lines) {
      if (y - lineHeight < margin) {
        page = pdf.addPage([width, height]);
        y = height - margin;
      }
      y -= lineHeight;
      page.drawText(line, { x: margin, y, size, font, color: options.color ?? ink });
    }
    y -= options.gap ?? 4;
  };

  const [title = "", ...rest] = input.contractText.split("\n");
  write(CONTRACTOR.product, { font: bold, size: 9, color: muted, gap: 2 });
  write(title, { font: bold, size: 15, gap: 2 });
  write(`Protocolo ${input.protocol}`, { size: 9, color: muted, gap: 10 });
  for (const raw of rest) {
    const line = raw.trim();
    if (!line) {
      y -= 6;
      continue;
    }
    if (isClauseTitle(line)) write(line, { font: bold, size: 11, gap: 3 });
    else write(line);
  }

  y -= 10;
  write("Registro do aceite eletrônico", { font: bold, size: 11, gap: 3 });
  const acceptedAt = new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "medium",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(input.acceptedAt));
  for (const line of [
    `Protocolo: ${input.protocol}`,
    `Aceito em: ${acceptedAt} (horário de Brasília)`,
    `E-mail da contratante: ${input.email}`,
    `Endereço IP: ${input.acceptedIp ?? "não registrado"}`,
    `Versão do texto: ${input.contractVersion}`,
    `Código de integridade (SHA-256): ${input.contractSha256}`,
  ]) {
    write(line, { size: 9, color: muted, gap: 1 });
  }
  return pdf.save();
}
