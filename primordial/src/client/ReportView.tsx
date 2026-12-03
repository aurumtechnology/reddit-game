import { useEffect, useState } from 'react';
import type { Report } from '../shared/game';
import { Diorama } from './Diorama';
import { GazettePanel } from './GazettePanel';
import { PopulationChart } from './PopulationChart';
import { ResultCard } from './ResultCard';
import { sfx } from './sound';

interface Props {
  report: Report;
  practice: boolean;
  chips?: string[];
  streak?: string | null;
  snoovatarUrl?: string | null;
  onShare?: () => Promise<{ ok: boolean; error?: string }>;
  onApplySuggestion: () => void;
  onPrimary: () => void;
  primaryLabel: string;
  onBack?: () => void;
  backLabel?: string;
  /** Replaces the line above the headline, e.g. "Last night's star: ...". */
  eyebrow?: string;
  /** A report of someone else's night: no repair suggestion. */
  spectator?: boolean;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

/**
 * The night report. A real night is revealed step by step (headline, card, chart, story, then the extras);
 * a practice night and reduced-motion players see everything at once. "Skip" jumps to the end.
 */
export function ReportView({ report, practice, chips = [], streak = null, snoovatarUrl = null, onShare, onApplySuggestion, onPrimary, primaryLabel, onBack, backLabel = 'Back', eyebrow, spectator = false }: Props) {
  const { fate, story } = report;
  const total = 3 + story.lines.length; // headline, card, chart, then each story line
  const instant = practice || prefersReducedMotion();
  const [shown, setShown] = useState(instant ? total + 1 : 0);

  useEffect(() => {
    if (shown > total) return;
    const id = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 200 : 800);
    return () => clearTimeout(id);
  }, [shown, total]);

  useEffect(() => {
    if (!practice && shown === 2) sfx(fate.kind === 'extinct' ? 'extinct' : 'survive');
  }, [shown, practice, fate.kind]);

  const visible = (i: number) => shown > i;
  const done = shown >= total;

  return (
    <section className="panel" aria-label="Night report">
      <p className="eyebrow">
        {eyebrow ?? (practice ? `Practice night under the forecast: ${report.env.name}. The real night may differ.` : `Night of ${report.dayKey}${report.env.nights > 1 ? ' · lasting event' : ''}${report.env.modifier ? ` · ${report.env.modifier.label}` : ''}`)}
      </p>
      {visible(0) && <h2 className="headline">{story.headline}</h2>}
      {visible(1) && <ResultCard report={report} chips={chips} streak={streak} snoovatarUrl={snoovatarUrl} onShare={practice ? undefined : onShare} />}
      {visible(2) && (
        <>
          <Diorama sim={report.night.sim} species={report.night.species} mineId={report.species.id} durationMs={practice ? 8000 : 11000} />
          <details className="chart-toggle">
            <summary>Show population chart</summary>
            <PopulationChart lines={report.chart} durationMs={800} />
          </details>
        </>
      )}
      {story.lines.map((line, i) =>
        visible(3 + i) ? (
          <p className="story" key={i}>
            {line}
          </p>
        ) : null,
      )}
      {done && (
        <p className="sr-only" role="status">
          Night report ready. {report.species.name}: {fate.kind === 'extinct' ? 'extinct' : `${Math.round(report.result.start)} to ${Math.round(report.result.end)}, ${fate.kind}`}.
        </p>
      )}
      {!done && (
        <button type="button" className="btn btn-ghost" onClick={() => setShown(total + 1)}>
          Skip
        </button>
      )}
      {done && (
        <>
          {fate.suggestion && !spectator && (
            <button type="button" className="btn" onClick={onApplySuggestion}>
              {fate.suggestion.label}
            </button>
          )}
          <GazettePanel gazette={report.gazette} collapsible />
          <div className="actions">
            {onBack && (
              <button type="button" className="btn btn-ghost" onClick={onBack}>
                {backLabel}
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={onPrimary}>
              {primaryLabel}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
