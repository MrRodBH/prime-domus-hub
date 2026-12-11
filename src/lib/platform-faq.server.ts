import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { getRequest, getRequestIP, setResponseHeader } from "@tanstack/react-start/server";
import { rateLimit } from "./rate-limit.server";
import { readPublicPlans } from "./public-plans.server";
import { buildFaqInstructions, type FaqAnswer } from "./platform-faq";

/** Visitor support is platform consumption, never attributed to a made-up tenant. */
export async function answerPublicFaq(question: string): Promise<FaqAnswer> {
  setResponseHeader("Cache-Control", "no-store");
  try {
    const ip = getRequest().headers.get("cf-connecting-ip") ?? getRequestIP({ xForwardedFor: true }) ?? "unknown";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    // The existing limiter fails open on provider failure: count=0 must fail closed for billable public AI.
    const visitor = await rateLimit({ scope: "platform-faq", key, limit: 10, windowSeconds: 600 });
    if (!visitor.allowed || visitor.count < 1) {
      return { ok: false, error: "O assistente está temporariamente indisponível. Aguarde alguns minutos; as dúvidas frequentes continuam disponíveis." };
    }
    const global = await rateLimit({ scope: "platform-faq-budget", key: "public", limit: 200, windowSeconds: 86400 });
    if (!global.allowed || global.count < 1) {
      return { ok: false, error: "O assistente atingiu o limite de consultas de hoje. Consulte as dúvidas frequentes ou o atendimento comercial." };
    }
    const plans = await readPublicPlans();
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: buildFaqInstructions(plans),
      input: question,
      reasoning: { effort: "low" },
      max_output_tokens: 1200,
    });
    let answer = "";
    let completed = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") answer += event.delta;
      if (event.type === "response.completed") completed = true;
      if (event.type === "response.incomplete") {
        throw new Error("FAQ generation did not complete");
      }
    }
    if (!completed || !answer.trim()) throw new Error("FAQ empty response");
    return { ok: true, answer: answer.trim() };
  } catch (error) {
    console.error("platform-faq failed", error instanceof GatewayError ? { code: error.code, ids: error.ids } : { kind: "application" });
    return { ok: false, error: "Não foi possível responder agora. Sua pergunta foi mantida; consulte as dúvidas frequentes ou tente novamente mais tarde." };
  }
}