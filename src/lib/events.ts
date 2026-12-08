import { getCollection } from 'astro:content';

/** Splits events into upcoming (ascending) and past (descending) at build time. */
export async function getEvents(now = new Date()) {
  const all = await getCollection('events', (e) => !e.data.draft);
  const end = (e: (typeof all)[number]) => (e.data.endDate ?? e.data.date).getTime();
  const upcoming = all.filter((e) => end(e) >= now.getTime()).sort((a, b) => a.data.date.getTime() - b.data.date.getTime());
  const past = all.filter((e) => end(e) < now.getTime()).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  return { upcoming, past };
}
