import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/auth/AuthPage';

const PLATFORM_TITLE = 'Real One — Plataforma de Gestão e Tecnologia com IA para Imobiliárias';
const PLATFORM_DESCRIPTION =
  'Plataforma SaaS com inteligência artificial para imobiliárias: site e catálogo próprios, CRM com Kanban, gestão de imóveis, campanhas, domínio próprio e insights de decisão.';

export const Route = createFileRoute('/auth')({
  head: () => ({ meta: [
    { title: 'Acesso à plataforma — REAL ONE' },
    { name: 'description', content: PLATFORM_DESCRIPTION },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: PLATFORM_TITLE },
    { property: 'og:description', content: PLATFORM_DESCRIPTION },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: AuthPage,
});
