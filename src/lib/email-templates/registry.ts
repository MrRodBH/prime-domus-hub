import type { ComponentType } from 'react'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
import { template as novoLeadTemplate } from './novo-lead'
import { template as definirSenhaTemplate } from './definir-senha'
import { template as senhaAlteradaTemplate } from './senha-alterada'
import { template as boasVindasContratacaoTemplate } from './boas-vindas-contratacao'
import { template as chamadoSuporteTemplate } from './chamado-suporte'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'novo-lead': novoLeadTemplate,
  'definir-senha': definirSenhaTemplate,
  'senha-alterada': senhaAlteradaTemplate,
  'boas-vindas-contratacao': boasVindasContratacaoTemplate,
  'chamado-suporte': chamadoSuporteTemplate,
}
