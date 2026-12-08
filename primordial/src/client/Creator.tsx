import { useState } from 'react';
import { DIETS, TOTAL_DNA, TRAITS } from '../shared/dna';
import { randomName } from '../shared/names';
import type { Diet, Dna, Evo } from '../shared/types';
import type { SpeciesDraft } from './api';
import { EVO_INFO, EVO_TRAITS, evoTotal, spriteDna } from '../shared/evolution';
import { BIOME_IDS, BIOMES } from '../shared/expansion';
import { CreatureSprite } from './CreatureSprite';
import { Stage } from './Stage';

const TRAIT_INFO: Record<keyof Dna, { label: string; icon: string; hint: string }> = {
  size: { label: 'Size', icon: '●', hint: 'Hits harder and survives cold. Eats more. Beats senses, loses to armor.' },
  speed: { label: 'Speed', icon: '➤', hint: 'Catches and escapes. Burns energy. Beats armor, loses to senses.' },
  armor: { label: 'Armor', icon: '■', hint: 'Shrugs off bites and ash. Beats size, loses to speed.' },
  senses: { label: 'Senses', icon: '◉', hint: 'Finds food and sees danger. Beats speed, loses to size.' },
};

const DIET_INFO: Record<Diet, { label: string; hint: string }> = {
  plants: { label: 'Plants', hint: 'Eats plants. Safe, but droughts hurt.' },
  meat: { label: 'Meat', hint: 'Hunts other species. Feast or famine.' },
  scavenger: { label: 'Scavenger', hint: 'Eats scraps and leftovers.' },
};

interface Props {
  draft: SpeciesDraft;
  onChange: (draft: SpeciesDraft) => void;
  forecast: string;
  busy: boolean;
  error: string | null;
  /** Goes on to the practice night. */
  onNext: () => void;
  evo: Evo;
  crowns: number;
  /** Environment id of tonight's forecast, drawn as the backdrop. */
  sceneId: string;
  /** A reminder of what was on last night, since some events last several nights. */
  lastNight: string;
  /** A warning about a rare event announced for the night after tonight, if any. */
  omen: string | null;
  /** Picks a build that does well under tonight's forecast. */
  onQuickStart: () => void;
  /** Smart start works once a day. */
  smartUsed: boolean;
  /** A plain random build, as often as you like. */
  onRandom: () => void;
  /** Label of the main button. */
  nextLabel?: string;
  /** Hides Smart start (the 5-night run has no daily forecast to tune against). */
  hideSmart?: boolean;
  /** One tap: Smart start, then release. Left out when it does not apply. */
  onPlayNow?: () => void;
}

export function Creator({ draft, onChange, forecast, busy, error, onNext, evo, crowns, sceneId, lastNight, omen, onQuickStart, smartUsed, onRandom, nextLabel = 'Next: practice night', hideSmart = false, onPlayNow }: Props) {
  const [diceCount, setDiceCount] = useState(1);
  const used = TRAITS.reduce((sum, t) => sum + draft.dna[t], 0);
  const left = TOTAL_DNA - used;

  const bump = (trait: keyof Dna, delta: number) => {
    const next = draft.dna[trait] + delta;
    if (next < 0 || next > TOTAL_DNA || left - delta < 0) return;
    onChange({ ...draft, dna: { ...draft.dna, [trait]: next } });
  };

  const rollName = () => {
    setDiceCount((c) => c + 1);
    onChange({ ...draft, name: randomName(Date.now() % 1_000_000 + diceCount) });
  };

  return (
    <section className="panel" aria-label="Species designer">
      {onPlayNow && (
        <div className="play-now">
          <button type="button" className="btn btn-primary wide" onClick={onPlayNow} disabled={busy}>
            Play now
          </button>
          <p className="hint">Picks the best build for tonight and releases it. Or design your own below.</p>
        </div>
      )}
      <Stage envId={sceneId}>
        <CreatureSprite dna={spriteDna({ dna: draft.dna, evo })} evo={evo} crowns={crowns} diet={draft.diet} name={draft.name || 'creature'} width={224} />
      </Stage>

      <div className="name-row">
        <input
          className="name-input"
          value={draft.name}
          maxLength={24}
          placeholder="Name your species"
          aria-label="Species name"
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
        />
        <button type="button" className="btn btn-ghost" onClick={rollName} aria-label="Random name" title="Random name">
          {'🎲'}
        </button>
      </div>

      <p className="points" aria-live="polite">
        {left === 0 ? 'All 10 DNA points placed' : `${left} DNA point${left === 1 ? '' : 's'} left`}
      </p>

      {TRAITS.map((t) => (
        <div className="trait" key={t}>
          <div className="trait-head">
            <span className="trait-name">
              <span aria-hidden="true">{TRAIT_INFO[t].icon}</span> {TRAIT_INFO[t].label}
            </span>
            <span className="stepper">
              <button type="button" className="btn btn-round" onClick={() => bump(t, -1)} disabled={draft.dna[t] === 0} aria-label={`Less ${TRAIT_INFO[t].label}`}>
                {'−'}
              </button>
              <strong className="trait-value">
                {draft.dna[t]}
                {evo[t] > 0 && <span className="evo-bonus" title="From evolution: kept while the lineage lives"> +{evo[t]}</span>}
              </strong>
              <button type="button" className="btn btn-round" onClick={() => bump(t, 1)} disabled={left === 0} aria-label={`More ${TRAIT_INFO[t].label}`}>
                +
              </button>
            </span>
          </div>
          <div className="blocks" aria-hidden="true">
            {Array.from({ length: TOTAL_DNA + evo[t] }, (_, i) => (
              <span key={i} className={i < draft.dna[t] ? 'on' : i < draft.dna[t] + evo[t] ? 'evo-on' : ''} />
            ))}
          </div>
          <p className="hint">{TRAIT_INFO[t].hint}</p>
        </div>
      ))}

      {evoTotal(evo) > 0 && (
        <p className="hint evo-line">
          Evolution is added on top of your DNA ({'★'} gold):{' '}
          {EVO_TRAITS.filter((t) => evo[t] > 0)
            .map((t) => `${EVO_INFO[t].label} +${evo[t]}`)
            .join(', ')}
        </p>
      )}

      <p className="eyebrow group-label">Diet</p>
      <div className="diets" role="radiogroup" aria-label="Diet">
        {DIETS.map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={draft.diet === d}
            className={`btn diet ${draft.diet === d ? 'is-on' : ''}`}
            onClick={() => onChange({ ...draft, diet: d })}
          >
            {DIET_INFO[d].label}
          </button>
        ))}
      </div>
      <p className="hint">{DIET_INFO[draft.diet].hint}</p>

      <p className="eyebrow group-label">Habitat</p>
      <div className="diets biomes" role="radiogroup" aria-label="Habitat">
        {BIOME_IDS.map((b) => (
          <button key={b} type="button" role="radio" aria-checked={(draft.biome ?? 'meadow') === b} className={`btn diet ${(draft.biome ?? 'meadow') === b ? 'is-on' : ''}`} onClick={() => onChange({ ...draft, biome: b })}>
            <span aria-hidden="true">{BIOMES[b].icon}</span> {BIOMES[b].name}
          </button>
        ))}
      </div>
      <p className="hint">{BIOMES[draft.biome ?? 'meadow'].blurb}</p>

      <p className="forecast">Tonight: {forecast}</p>
      <p className="hint">{lastNight}</p>
      {omen && (
        <p className="omen" role="status">
          {omen}
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="actions">
        {!hideSmart && (
          <button type="button" className="btn btn-ghost" onClick={onQuickStart} disabled={busy || smartUsed} title="Tries six builds against tonight's forecast and picks the best. Once a day.">
            {smartUsed ? 'Smart start (used today)' : 'Smart start'}
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={onRandom} disabled={busy}>
          Random
        </button>
        <button type="button" className="btn btn-primary" onClick={onNext} disabled={busy || left !== 0}>
          {nextLabel}
        </button>
      </div>
    </section>
  );
}
