import { db } from './mongo';

// Shown until you save something from /admin (and whenever MongoDB is not configured).
export const DEFAULTS = {
  brand: 'Giga Tech Solutions',
  tagline: 'We build fast, beautiful software.',
  about: 'Giga Tech Solutions is a small team shipping web and mobile products end to end: design, engineering and launch.',
  available: true,
  contacts: [
    { k: 'Phone', v: '+91 00000 00000' },
    { k: 'Email', v: 'hello@example.com' },
  ],
  // First two rows drive the completion rate (projects, completed).
  stats: [
    { label: 'Projects', value: 12 },
    { label: 'Completed', value: 10 },
    { label: 'Clients', value: 8 },
    { label: 'Years', value: 2 },
  ],
  socials: [], // { k: 'GitHub' | 'LinkedIn' | ..., v: url }
  ghUsers: ['', ''],
  langs: [['JavaScript', 38], ['TypeScript', 22], ['Python', 18], ['CSS', 12], ['HTML', 10]],
  projects: [
    { t: 'Sample Project', d: 'Replace me from the admin panel.', live: 'https://example.com', gh: 'https://github.com', tags: 'Next.js, MongoDB' },
  ],
  reviews: [{ q: 'Replace me from the admin panel.', w: 'Client', rating: 5 }],
};

export async function getData() {
  try {
    const d = await db();
    if (!d) return DEFAULTS;
    const row = await d.collection('site').findOne({ _id: 'main' });
    if (!row) return DEFAULTS;
    const { _id, ...rest } = row;
    return { ...DEFAULTS, ...rest };
  } catch {
    return DEFAULTS;
  }
}

export async function saveData(data) {
  const d = await db();
  if (!d) throw new Error('MONGODB_URI is not set');
  await d.collection('site').replaceOne({ _id: 'main' }, { _id: 'main', ...data }, { upsert: true });
}
