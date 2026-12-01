import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const pages = (label, directory, slugs) => ({ label, items: slugs.map((slug) => `${directory}/${slug}`) });

export default defineConfig({
  site: 'https://bobwithhuman.github.io',
  base: '/docs',
  integrations: [
    starlight({
      title: 'WithHuman Docs',
      tableOfContents: false,
      logo: { src: './src/assets/logo.png' },
      customCss: ['./src/styles/theme.css'],
      routeMiddleware: './src/routeData.ts',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/BobWithHuman/docs' }],
      components: { Header: './src/components/Header.astro', SocialIcons: './src/components/HeaderNav.astro', PageTitle: './src/components/PageTitle.astro', Head: './src/components/Head.astro', ThemeSelect: './src/components/ThemeSelect.astro' },
      sidebar: [
        pages('Overview', 'overview', ['motivation', 'goals', 'current-status', 'how-to-read']),
        pages('Getting Started', 'getting-started', ['architecture', 'walkthrough', 'quickstart', 'supported-agents']),
        pages('Security Operations', 'operations', ['inventory-and-keys', 'triage-and-evidence', 'edr-wazuh', 'viewer-and-maintenance']),
        {
          label: 'Engine',
          items: [
            { label: 'Overview', slug: 'engine/overview' },
            pages('I/O', 'engine/io', ['overview', 'ingress', 'event-schema', 'egress', 'modes']),
            pages('Collector', 'engine/collector', ['overview', 'normalization', 'sequencing', 'chunking', 'flagging', 'file-provenance']),
            pages('Generator', 'engine/generator', ['overview', 'nodes', 'call-risk', 'edges', 'token-index']),
            pages('Decision Module', 'engine/decision-module', ['overview', 'fact-check', 'early-exit', 'candidates', 'jev-query', 'reconciliation', 'decision-table', 'provenance-record']),
            pages('Jev', 'engine/jev', ['overview', 'states', 'questions', 'limits-and-logs']),
            pages('Storage', 'engine/storage', ['overview', 'neo4j', 'session-files', 'auth-db']),
          ],
        },
        {
          label: 'Reference',
          items: [
            'appendix/configuration',
            'appendix/api-reference',
            pages('Integrations', 'appendix/integrations', ['agent-hook', 'gateway-authorization', 'adapter-contract']),
            'appendix/evaluation',
            'appendix/known-issues',
            'references/research',
            'references/external-specs',
            'references/internal-docs',
            'references/changelog',
          ],
        },
      ],
    }),
  ],
});
