import { isHexColor, isSiteTemplateId } from "./catalog";
import type { SiteModel } from "./model";

export const SITE_PREVIEW_MESSAGE = "realone:site-preview";
export const SITE_PREVIEW_READY = "realone:site-preview-ready";

const SAFE_IMAGE = /^(https:\/\/|blob:|\/)/i;

/** Shape check for what the builder sends to the preview frame. */
export function isSitePreviewModel(value: unknown): value is SiteModel {
  if (typeof value !== "object" || value === null) return false;
  const m = value as Partial<SiteModel>;
  if (!isSiteTemplateId(m.templateId) || typeof m.name !== "string") return false;
  if (!m.colors || !Object.values(m.colors).every(isHexColor) || Object.keys(m.colors).length !== 7) return false;
  if (!m.fonts || !/^[A-Za-z0-9 ]{1,40}$/.test(m.fonts.heading ?? "") || !/^[A-Za-z0-9 ]{1,40}$/.test(m.fonts.body ?? "")) return false;
  if (!m.hero || typeof m.hero.title !== "string" || !m.contact || !Array.isArray(m.menu) || !Array.isArray(m.properties)) return false;
  for (const url of [m.logoUrl, m.hero.imageUrl]) if (url != null && (typeof url !== "string" || !SAFE_IMAGE.test(url))) return false;
  return true;
}
