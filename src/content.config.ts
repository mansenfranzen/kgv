import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const seiten = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/seiten' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    navTitle: z.string().optional(),
    order: z.number().optional(),
    icon: z.enum(['calendar', 'sprout', 'tools', 'key', 'people', 'house']).optional(),
    audience: z.string().optional(),
    parent: z.string().optional(),
    clubIntro: z.object({
      title: z.string().min(1),
      paragraphs: z.array(z.string().min(1)).min(1),
    }).optional(),
    post: z.object({
      author: z.string().trim().min(1),
      date: z.iso.date(),
      pinned: z.boolean().default(false),
    }).optional(),
    calendar: z.object({
      title: z.string(),
      events: z.array(z.object({
        date: z.iso.date(),
        time: z.iso.time({ precision: -1 }),
        title: z.string().min(1),
        place: z.string().min(1),
      })).min(1),
    }).optional(),
    team: z.object({
      title: z.string(),
      notice: z.string(),
      members: z.array(z.object({
        name: z.string().min(1),
        role: z.string().min(1),
        portrait: image(),
        intro: z.string().min(1),
      })).min(1),
    }).optional(),
    gallery: z.object({
      title: z.string(),
      images: z.array(z.object({
        src: image(),
        alt: z.string().min(1),
        caption: z.string().min(1),
      })).min(1),
    }).optional(),
  }),
});

const start = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/start' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    eyebrow: z.string(),
    intro: z.string(),
    titleImages: z.array(z.object({
      src: image(),
      alt: z.string().min(1),
      caption: z.string().min(1),
    })).min(2),
    topicsTitle: z.string(),
    topicsIntro: z.string(),
    membersTitle: z.string(),
    membersIntro: z.string(),
    datesStatus: z.string(),
    datesText: z.string(),
    applicantsTitle: z.string(),
    applicantsIntro: z.string(),
    communityTitle: z.string(),
    communityIntro: z.string(),
  }),
});

export const collections = { seiten, start };
