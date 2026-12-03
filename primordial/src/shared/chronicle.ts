import type { Gazette } from './gazette';

/** The daily Chronicle post, as Markdown: the night's front page in a form people can discuss. */
export function buildChronicle(gazette: Gazette, dayKey: string): { title: string; body: string } {
  const title = `Primordial, night of ${dayKey}: ${gazette.headline}`;
  const rows = gazette.stats.map((s) => `| ${s.label} | ${s.value} |`).join('\n');
  const body = [
    `**${gazette.headline}**`,
    '',
    gazette.deck,
    '',
    '| Stat | Value |',
    '|---|---|',
    rows,
    '',
    'What would you have built to survive this? Share your species in the comments, then come back after midnight US East to design tonight’s one.',
  ].join('\n');
  return { title, body };
}
