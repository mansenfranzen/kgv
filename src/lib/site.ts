import { getCollection, getEntry } from 'astro:content';

export const design = {
  name: 'Klar & nah',
  branch: 'design/klar-und-nah',
};

export function url(path = '') {
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

export async function homeContent() {
  const entry = await getEntry('start', 'start');
  if (!entry) throw new Error('Die Markdown-Inhalte der Startseite fehlen.');
  return entry.data;
}

export async function topics() {
  const pages = await getCollection('seiten', ({ data }) => data.order !== undefined);
  return pages.sort((a, b) => a.data.order! - b.data.order!);
}
