import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getCollection } from 'astro:content';

// Pages with `hold: true` in frontmatter get a red sidebar link (class `sidebar-hold`, styled in theme.css).
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const holdHrefs = new Set(
  (await getCollection('docs', (entry) => entry.data.hold === true)).map((entry) => `${base}/${entry.id}/`),
);

const mark = (entries) => {
  for (const entry of entries) {
    if (entry.type === 'group') mark(entry.entries);
    else if (holdHrefs.has(entry.href)) entry.attrs = { ...entry.attrs, class: 'sidebar-hold' };
  }
};

export const onRequest = defineRouteMiddleware((context) => {
  mark(context.locals.starlightRoute.sidebar);
});
