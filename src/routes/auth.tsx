import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from '@/components/auth/AuthPage';
import { PLATFORM_DESCRIPTION, PLATFORM_TITLE } from '@/lib/home-seo';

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
