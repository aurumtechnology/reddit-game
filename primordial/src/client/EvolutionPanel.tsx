import { MAX_CROWNS } from '../shared/game';
import { EVO_INFO, EVO_TRAITS, MAX_EVO_PER_TRAIT, MAX_EVO_POINTS, type EvoTrait } from '../shared/evolution';
import type { Profile } from '../shared/game';
import { ABILITIES, ABILITY_IDS, abilitySlots, ABILITY_UNLOCKS, fossilTrait, type AbilityId } from '../shared/expansion';

interface Props {
  profile: Profile;
  busy: boolean;
  onEvolve: (trait: EvoTrait) => void;
  onAscend: () => void;
  /** Left out in the 5-night run, which has no abilities or relics. */
  onAbility?: (id: AbilityId) => void;
  onRelic?: (fossil: string) => void;
}

/** Spend the evolution points earned by surviving nights. Upgrades stay while the lineage lives. */
export function EvolutionPanel({ profile, busy, onEvolve, onAscend, onAbility, onRelic }: Props) {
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
      {onAbility && <AbilityPicker profile={profile} busy={busy} onAbility={onAbility} />}
      {onRelic && <RelicList profile={profile} busy={busy} onRelic={onRelic} />}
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

/** Abilities open at 3 and 7 points earned: pick which ones your lineage carries. */
function AbilityPicker({ profile, busy, onAbility }: { profile: Profile; busy: boolean; onAbility: (id: AbilityId) => void }) {
  const slots = abilitySlots(profile.evoEarned);
  const next = ABILITY_UNLOCKS.find((n) => profile.evoEarned < n);
  if (slots === 0) {
    return <p className="hint">Abilities unlock at {ABILITY_UNLOCKS[0]} evolution points earned: {profile.evoEarned} so far.</p>;
  }
  const free = slots - profile.abilities.length;
  return (
    <div className="abilities">
      <p className="eyebrow">Abilities</p>
      <p className="hint">
        {free > 0 ? `${free} free slot${free === 1 ? '' : 's'}. Each gift has a price.` : 'Slots full: tap one to drop it.'}
        {next ? ` Another slot at ${next} points.` : ''}
      </p>
      <ul className="ability-list">
        {ABILITY_IDS.map((id) => {
          const on = profile.abilities.includes(id);
          return (
            <li key={id}>
              <button type="button" className={`btn diet ${on ? 'is-on' : ''}`} aria-pressed={on} disabled={busy || (!on && free <= 0)} onClick={() => onAbility(id)}>
                <span aria-hidden="true">{ABILITIES[id].icon}</span> {ABILITIES[id].name}
              </button>
              <span className="hint">{ABILITIES[id].blurb}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** A fossil leaves a relic: one free level in its strongest trait, once per lineage. */
function RelicList({ profile, busy, onRelic }: { profile: Profile; busy: boolean; onRelic: (fossil: string) => void }) {
  if (profile.fossils.length === 0 || !profile.hasPlayed) return null;
  return (
    <div className="relics">
      <p className="eyebrow">Relics</p>
      <p className="hint">{profile.relicFossil ? 'This lineage already carries a relic.' : 'Dig up a relic from a fossil of yours: one free level in its strongest trait. One per lineage.'}</p>
      {!profile.relicFossil && (
        <ul className="ability-list">
          {profile.fossils.slice(0, 4).map((f) => {
            const trait = fossilTrait(f);
            return (
              <li key={f.id}>
                <button type="button" className="btn btn-ghost" disabled={busy || profile.evo[trait] >= MAX_EVO_PER_TRAIT} onClick={() => onRelic(f.id)}>
                  {'\u{1F9B4}'} {f.name}: +1 {EVO_INFO[trait].label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
