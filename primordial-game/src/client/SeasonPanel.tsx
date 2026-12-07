import type { SeasonInfo } from '../shared/season';

interface Props {
  season: SeasonInfo;
  me?: string;
  onOpenPlayer?: (user: string) => void;
}

function Name({ user, onOpen }: { user: string; onOpen?: (user: string) => void }) {
  if (!onOpen) return <strong>u/{user}</strong>;
  return (
    <button type="button" className="link" onClick={() => onOpen(user)}>
      u/{user}
    </button>
  );
}

/** The week's standings, the community goal, and last week's champion. */
export function SeasonPanel({ season, onOpenPlayer }: Props) {
  const { goal } = season;
  const pct = Math.min(100, Math.round((goal.survived / goal.target) * 100));
  return (
    <section className="panel" aria-label="Season">
      <p className="eyebrow">
        Season {season.index + 1} · {season.daysLeft} day{season.daysLeft === 1 ? '' : 's'} left
      </p>
      {season.mine ? (
        <p className="story">
          You are <strong>#{season.mine.rank}</strong> with {season.mine.points} points after {season.mine.nights} night{season.mine.nights === 1 ? '' : 's'}.
        </p>
      ) : (
        <p className="hint">Play a night to score. Surviving is worth 10, hunting and revenge add more.</p>
      )}
      {season.top.length > 0 && (
        <ol className="board">
          {season.top.map((r, i) => (
            <li key={r.user}>
              <span className="rank">{i + 1}</span>
              <span className="who">
                <Name user={r.user} onOpen={onOpenPlayer} />
                <span className="hint"> {r.species}</span>
              </span>
              <span className="score">{r.points} pts</span>
            </li>
          ))}
        </ol>
      )}
      <p className="eyebrow goal-title">Community goal</p>
      <p className="hint">
        {goal.reached ? 'Reached! The ecosystem is thriving together.' : `Together, survive ${goal.target} nights this week (${goal.survived} so far).`}
      </p>
      <div className="meter" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Community goal progress">
        <span style={{ width: `${pct}%` }} />
      </div>
      {season.goalLastWeek && <p className="hint">Last week's goal was reached: everyone who survives a night this week gets a bonus evolution point.</p>}
      {season.lastWinner && (
        <p className="hint">
          Last season's champion: <Name user={season.lastWinner.user} onOpen={onOpenPlayer} /> with {season.lastWinner.points} points.
        </p>
      )}
    </section>
  );
}
