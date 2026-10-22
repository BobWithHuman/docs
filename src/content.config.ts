import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    // hold: true marks a page as on hold (red title and red sidebar link). See src/routeData.ts.
    schema: docsSchema({ extend: z.object({ hold: z.boolean().optional() }) }),
  }),
};
