/** Public platform contact, independent of tenant contact settings. */
const whatsapp = (texto: string) => `https://wa.me/5531987008880?text=${encodeURIComponent(texto)}`;
export const PLATFORM_WHATSAPP_URL = whatsapp("Olá! Gostaria de saber mais sobre os planos do Real One.");
export const PLATFORM_DEMO_WHATSAPP_URL = whatsapp("Olá! Estou vendo a demonstração do Real One e gostaria de tirar uma dúvida.");
/** Public address of the plans page, offered by the assistant when the visitor is ready to contract. */
export const PLATFORM_PLANS_URL = "https://realone.com.br/planos";
