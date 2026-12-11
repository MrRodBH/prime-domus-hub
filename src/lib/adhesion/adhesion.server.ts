// Server-only: records an accepted adhesion term. Never import from components.
import { getRequest, getRequestIP } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { startAdhesionCheckout } from "@/lib/billing/adhesion-checkout.server";
import { toPublicPlans } from "@/lib/public-plans";
import { rateLimit } from "@/lib/rate-limit.server";
import { CONTRACT_VERSION, contractToText, renderContract } from "./contract";
import { normalizeCnpj, onlyDigits } from "./documents";
import type { AdhesionInput, AdhesionResult } from "./schema";

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function newProtocol(now: Date): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (byte) => alphabet.charAt(byte % alphabet.length),
  ).join("");
  return `RO-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${random}`;
}

export async function recordAdhesion(input: AdhesionInput): Promise<AdhesionResult> {
  if (input.contractVersion !== CONTRACT_VERSION) {
    return { ok: false, error: "O contrato foi atualizado. Recarregue a página e leia a versão atual." };
  }

  let ip: string | null = null;
  let userAgent: string | null = null;
  try {
    const headers = getRequest().headers;
    userAgent = headers.get("user-agent")?.slice(0, 400) ?? null;
    ip = headers.get("cf-connecting-ip") ?? getRequestIP({ xForwardedFor: true }) ?? null;
  } catch {
    // No request scope: the acceptance is still recorded, without origin details.
  }

  const limit = await rateLimit({ scope: "adhesion", key: ip ?? "unknown", limit: 5, windowSeconds: 600 });
  if (!limit.allowed) {
    return { ok: false, error: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." };
  }

  const { data: row, error: planError } = await supabaseAdmin
    .from("commercial_plans")
    .select("id,code,name,description,status,sort_order,metadata")
    .eq("code", input.planCode)
    .eq("status", "active")
    .maybeSingle();
  if (planError) {
    console.error("recordAdhesion plan lookup failed", planError.message);
    return { ok: false, error: "Não foi possível registrar a adesão agora. Tente novamente." };
  }
  const plan = row ? toPublicPlans([row])[0] : undefined;
  if (!row || !plan) {
    return { ok: false, error: "Este plano não está mais disponível. Escolha outro plano." };
  }

  const { accepted: _accepted, planCode: _planCode, contractVersion: _version, ...party } = input;
  const contractText = contractToText(renderContract(party, plan));
  const now = new Date();
  const { data: saved, error } = await supabaseAdmin
    .from("commercial_adhesion_requests")
    .insert({
      protocol: newProtocol(now),
      plan_id: row.id,
      plan_snapshot: plan,
      person_type: input.personType,
      legal_name: input.legalName,
      trade_name: input.tradeName || null,
      document: input.personType === "pf" ? onlyDigits(input.document) : normalizeCnpj(input.document),
      creci: input.creci.toUpperCase(),
      creci_uf: input.creciUf,
      responsible_name: input.personType === "pj" ? input.responsibleName : null,
      responsible_cpf: input.personType === "pj" ? onlyDigits(input.responsibleCpf) : null,
      email: input.email,
      whatsapp: onlyDigits(input.whatsapp),
      address: {
        cep: onlyDigits(input.cep),
        street: input.street,
        number: input.number,
        complement: input.complement,
        district: input.district,
        city: input.city,
        state: input.state,
      },
      contract_version: CONTRACT_VERSION,
      contract_text: contractText,
      contract_sha256: await sha256Hex(contractText),
      accepted_at: now.toISOString(),
      accepted_ip: ip,
      accepted_user_agent: userAgent,
    })
    .select("protocol,accepted_at")
    .single();
  if (error || !saved) {
    console.error("recordAdhesion insert failed", error?.message);
    return { ok: false, error: "Não foi possível registrar a adesão agora. Tente novamente." };
  }
  const checkout = await startAdhesionCheckout(saved.protocol, true);
  return {
    ok: true,
    protocol: saved.protocol,
    acceptedAt: saved.accepted_at,
    checkoutUrl: checkout.ok ? checkout.url : null,
  };
}
