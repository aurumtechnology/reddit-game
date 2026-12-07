import type { EcosystemInfo } from '../shared/game';
import { WILD_SPECIES } from '../shared/wild';

/** How many species entered tonight and what they eat. The builds stay secret until the night is over. */
export function Ecosystem({ info, region }: { info: EcosystemInfo; region?: string }) {
  const { diets } = info;
  return (
    <section className="panel" aria-label="Tonight's ecosystem">
      <p className="eyebrow">Tonight{region ? ` in ${region}` : "'s ecosystem"}</p>
      <p className="story">
        {info.players} player species have entered: {diets.plants} plant eater{diets.plants === 1 ? '' : 's'}, {diets.meat} hunter{diets.meat === 1 ? '' : 's'}, {diets.scavenger} scavenger
        {diets.scavenger === 1 ? '' : 's'}.
      </p>
      <p className="hint">
        Their builds stay secret until the night is over. {WILD_SPECIES.length} wild species share the night, and when few players take part, wild hunters join so nobody
        is alone out there.
      </p>
    </section>
  );
}

export function FirstNightGuide({ onClose }: { onClose: () => void }) {
  return (
    <section className="panel guide" aria-label="Your first night">
      <p className="eyebrow">Your first night: what just happened?</p>
      <ul className="facts">
        <li>The chart shows every species through the night. Yours is highlighted.</li>
        <li>The story names who ate whom. Eaten by a player? That player may become your nemesis.</li>
        <li>Surviving earns an evolution point. Spend it before you release again.</li>
        <li>Your beginner shield protects you for three nights. After that, design for the forecast.</li>
        <li>Every week is a season: survive, hunt and take revenge to climb the table.</li>
      </ul>
      <button type="button" className="btn btn-primary wide" onClick={onClose}>
        Got it
      </button>
    </section>
  );
}

export function ExtinctionPanel({ profile, fossilName }: { profile: { bestLineage: number; bestPeak: number; totalEaten: number; ascensions: number; lastLegacy: number; extinctions: number }; fossilName: string }) {
  return (
    <section className="panel" aria-label="Your record">
      <p className="eyebrow">Not the end</p>
      <p className="story">
        {fossilName} joins the museum as a fossil. What you have already achieved stays:
      </p>
      <ul className="facts">
        <li>Longest dynasty: {profile.bestLineage} night{profile.bestLineage === 1 ? '' : 's'}</li>
        <li>Biggest population: {profile.bestPeak}</li>
        <li>Eaten in total: {profile.totalEaten}</li>
        {profile.ascensions > 0 && <li>Crowns: {profile.ascensions}</li>}
        {profile.lastLegacy > 0 && <li>Legacy: {profile.lastLegacy} evolution point{profile.lastLegacy === 1 ? '' : 's'} carried to the new lineage</li>}
        <li>Fossils in the museum: {profile.extinctions}</li>
      </ul>
    </section>
  );
}
