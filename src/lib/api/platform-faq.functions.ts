import { createServerFn } from "@tanstack/react-start";
import { faqQuestionSchema } from "@/lib/platform-faq";

export const askPlatformFaq = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => faqQuestionSchema.parse(input))
  .handler(async ({ data }) => {
    const { answerPublicFaq } = await import("@/lib/platform-faq.server");
    return answerPublicFaq(data.question);
  });