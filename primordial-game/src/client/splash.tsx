import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import { spriteDna } from '../shared/evolution';
import { WILD_SPECIES } from '../shared/wild';
import { api, type Summary } from './api';
import { CreatureSprite } from './CreatureSprite';
import { Stage } from './Stage';
import '@fontsource/silkscreen/400.css';
import '@fontsource/silkscreen/700.css';
import './styles.css';

function countdown(until: string): string {
  const ms = Math.max(0, Date.parse(until) - Date.now());
  const total = Math.floor(ms / 1000);
  const h = String(Math.floor(total / 3600)).padStart(2, '0');
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

/** The small card shown in the Reddit feed: tonight's forecast, who is in, and how long until the night runs. */
function Splash() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, tick] = useState(0);

  useEffect(() => {
    api
      .summary()
      .then(setSummary)
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load'));
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const mascot = WILD_SPECIES[0]!;
  return (
    <main className="app splash">
      <h1 className="logo">Primordial</h1>
      <p className="tagline">Design a creature. Reddit's ecosystem decides if it lives.</p>
      <Stage envId={summary?.forecast.envId ?? 'calm'}>
        <CreatureSprite dna={spriteDna(mascot)} diet={mascot.diet} name={mascot.name} width={160} />
      </Stage>
      {error && <p className="error">{error}</p>}
      {summary && (
        <ul className="splash-facts">
          <li>
            <span className="hint">Tonight</span> {summary.forecast.text}
          </li>
          {summary.omen && (
            <li>
              <span className="hint">Omen for tomorrow</span> {summary.omen.name} ({summary.omen.chance}%)
            </li>
          )}
          <li>
            <span className="hint">In the ecosystem</span> {summary.species} species
          </li>
          <li>
            <span className="hint">The night runs in</span> {countdown(summary.nextNightAt)}
          </li>
        </ul>
      )}
      <button type="button" className="btn btn-primary wide splash-enter" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        Play
      </button>
    </main>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<Splash />);
