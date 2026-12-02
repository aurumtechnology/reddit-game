import type { Gazette } from '../shared/gazette';

/** The night's front page: a headline and seven numbers. */
export function GazettePanel({ gazette, collapsible = false }: { gazette: Gazette; collapsible?: boolean }) {
  const body = (
    <>
      <h3 className="headline gazette-headline">{gazette.headline}</h3>
      <p className="hint">{gazette.deck}</p>
      <dl className="gazette-stats">
        {gazette.stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
  return collapsible ? (
    <details className="panel gazette" aria-label="Daily Gazette">
      <summary className="eyebrow">Daily Gazette: {gazette.headline}</summary>
      {body}
    </details>
  ) : (
    <section className="panel gazette" aria-label="Daily Gazette">
      <p className="eyebrow">Daily Gazette</p>
      {body}
    </section>
  );
}
