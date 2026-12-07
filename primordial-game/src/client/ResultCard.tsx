import { useState } from 'react';
import { spriteDna } from '../shared/evolution';
import type { Report } from '../shared/game';
import { CreatureSprite } from './CreatureSprite';
import { renderCardPng } from './cardImage';
import { Stage } from './Stage';

interface Props {
  report: Report;
  /** Short badges: new evolution point, mutation, end of the lineage. */
  chips: string[];
  /** For example "Dynasty: 3 nights". */
  streak: string | null;
  snoovatarUrl: string | null;
  /** Posts the card as a comment. Missing on practice nights. */
  onShare?: () => Promise<{ ok: boolean; error?: string }>;
}

const VERDICT = { extinct: 'Extinct', thrived: 'Thriving', barely: 'Barely alive', survived: 'Survived' } as const;

/** The one card that sums up a night: creature, verdict, trend, streak, rival, and a way to share it. */
export function ResultCard({ report, chips, streak, snoovatarUrl, onShare }: Props) {
  const [note, setNote] = useState<string | null>(null);
  const { fate, species, result } = report;
  const rival = report.chart.find((c) => c.id === fate.rivalId);
  const trend = fate.kind === 'extinct' ? `Extinct on step ${result.extinctAt ?? '?'}` : `${Math.round(result.start)} → ${Math.round(result.end)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.card);
      setNote('Copied!');
    } catch {
      window.prompt('Copy your result card:', report.card);
    }
  };

  const download = async () => {
    const blob = await renderCardPng(report, streak);
    if (!blob) {
      setNote('Could not draw the picture here');
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `primordial-${report.dayKey}.png`;
    a.click();
    URL.revokeObjectURL(url);
    setNote('Picture saved');
  };

  const share = async () => {
    if (!onShare) return;
    setNote('Posting…');
    const out = await onShare();
    if (out.ok) setNote('Posted as a comment!');
    else {
      setNote(null);
      await copy(); // fall back to copying the card by hand
    }
  };

  return (
    <section className="result-card" aria-label="Result card">
      <Stage envId={report.env.id} small>
        <CreatureSprite dna={spriteDna(species)} evo={species.evo} crowns={species.crowns} diet={species.diet} name={species.name} width={128} />
        <div className="verdict-col">
          <p className={`verdict verdict-${fate.kind}`}>{VERDICT[fate.kind]}</p>
          {snoovatarUrl && <img className="snoo" src={snoovatarUrl} alt="Your Reddit avatar" width={48} height={48} />}
        </div>
      </Stage>
      <p className="card-name">
        <strong>{species.name}</strong> <span className="trend">{trend}</span>
      </p>
      {streak && <p className="hint">{streak}</p>}
      {rival && fate.eatenByRival >= 5 && (
        <p className="hint">
          Rival of the night: {rival.name} ({rival.wild ? 'wild' : rival.owner === 'sample' ? 'a sample player' : `u/${rival.owner}`})
        </p>
      )}
      {chips.length > 0 && (
        <ul className="chips" aria-label="Night highlights">
          {chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      <div className="actions">
        {onShare && (
          <button type="button" className="btn btn-ghost" onClick={() => void share()}>
            Post as comment
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => void copy()}>
          Copy result card
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => void download()}>
          Save as picture
        </button>
      </div>
      {note && (
        <p className="hint" role="status">
          {note}
        </p>
      )}
    </section>
  );
}
