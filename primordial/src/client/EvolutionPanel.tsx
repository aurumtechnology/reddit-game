import { MAX_CROWNS } from '../shared/game';
import { EVO_INFO, EVO_TRAITS, MAX_EVO_PER_TRAIT, MAX_EVO_POINTS, type EvoTrait } from '../shared/evolution';
import type { Profile } from '../shared/game';

interface Props {
  profile: Profile;
  busy: boolean;
  onEvolve: (trait: EvoTrait) => void;
  onAscend: () => void;
}

/** Spend the evolution points earned by surviving nights. Upgrades stay while the lineage lives. */
export function EvolutionPanel({ profile, busy, onEvolve, onAscend }: Props) {
  const status =
    profile.evoPoints > 0
      ? `${profile.evoPoints} evolution point${profile.evoPoints === 1 ? '' : 's'} to spend`
      : profile.evoEarned === 0
        ? 'Survive a night to earn your first point'
        : profile.evoEarned >= MAX_EVO_POINTS
          ? 'Fully evolved lineage'
          : 'No points left. Survive another night';

  return (
    <section className="panel" aria-label="Evolution">
      <p className="eyebrow">Evolution</p>
      <p className="points" aria-live="polite">
        {status}
      </p>
      <ul className="evo-list">
        {EVO_TRAITS.map((t) => {
          const level = profile.evo[t];
          const canBuy = profile.evoPoints > 0 && level < MAX_EVO_PER_TRAIT && !busy;
          return (
            <li key={t}>
              <span className="evo-name">
                <span aria-hidden="true">{EVO_INFO[t].icon}</span> {EVO_INFO[t].label}
              </span>
              <span className="pips" role="img" aria-label={`${EVO_INFO[t].label} level ${level} of ${MAX_EVO_PER_TRAIT}`}>
                {Array.from({ length: MAX_EVO_PER_TRAIT }, (_, i) => (
                  <span key={i} className={i < level ? 'on' : ''} />
                ))}
              </span>
              <button type="button" className="btn btn-round" disabled={!canBuy} onClick={() => onEvolve(t)} aria-label={`Evolve ${EVO_INFO[t].label}`}>
                +
              </button>
              <span className="hint evo-hint">{EVO_INFO[t].hint}</span>
            </li>
          );
        })}
      </ul>
      {profile.evoEarned >= MAX_EVO_POINTS && profile.ascensions < MAX_CROWNS && (
        <div className="ascend">
          <p className="hint">Your lineage has earned everything. Ascend: levels reset, you keep a golden crown, and two points come back.</p>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={onAscend}>
            Ascend (crown {profile.ascensions + 1})
          </button>
        </div>
      )}
      {profile.ascensions > 0 && <p className="hint">Crowns: {'\u{1F451}'.repeat(profile.ascensions)}</p>}
      <p className="hint">
        Lineage: {profile.evoEarned}/{MAX_EVO_POINTS} points earned. Upgrades are permanent while your species survives. Extinction resets them.
      </p>
    </section>
  );
}
