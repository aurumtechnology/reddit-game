import { useState } from 'react';
import { api, getDevUser, setDevUser } from './api';

/** Local-only tools. Rendered only by `npm run dev`; never part of the production build. */
export function DevBar({ today, onChange }: { today: string; onChange: () => void }) {
  const [user, setUser] = useState(getDevUser());
  const [note, setNote] = useState('');

  const act = async (label: string, fn: () => Promise<unknown>) => {
    setNote(`${label}…`);
    try {
      await fn();
      setNote(`${label}: done`);
      onChange();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'failed');
    }
  };

  return (
    <aside className="devbar" aria-label="Local dev tools">
      <p className="eyebrow">Local dev tools · game date {today}</p>
      <div className="devbar-row">
        <input className="name-input" value={user} maxLength={20} aria-label="Player name" onChange={(e) => setUser(e.target.value.replace(/[^A-Za-z0-9_-]/g, ''))} />
        <button
          type="button"
          className="btn"
          onClick={() => {
            setDevUser(user || 'you');
            onChange();
          }}
        >
          Play as
        </button>
      </div>
      <div className="devbar-row">
        <button type="button" className="btn" onClick={() => void act('Next night', api.dev.advance)}>
          Next night ▶
        </button>
        <button type="button" className="btn" onClick={() => void act('Seed players', api.dev.seed)}>
          Seed 4 players
        </button>
        <button type="button" className="btn" onClick={() => void act('Demo', api.dev.demo)}>
          Demo: 5 nights
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => void act('Reset', api.dev.reset)}>
          Reset
        </button>
      </div>
      {note && <p className="hint">{note}</p>}
    </aside>
  );
}
