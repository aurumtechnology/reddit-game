import { buildChronicle } from '../src/shared/chronicle';
import { buildGazette } from '../src/shared/gazette';
import { GameService, MemoryStore } from '../src/shared/game';
import { NoopRedditActions } from '../src/shared/redditActions';
import { simulate } from '../src/shared/sim';
import { environmentForDate } from '../src/shared/environment';
import { WILD_SPECIES } from '../src/shared/wild';

const input = { name: 'Armored Pancake', dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' };

function setup() {
  let current = new Date('2026-12-02T12:00:00Z');
  const actions = new NoopRedditActions();
  const game = new GameService(new MemoryStore(), () => current, actions);
  return { game, actions, nextDay: () => (current = new Date(current.getTime() + 86_400_000)) };
}

describe('Reddit layer', () => {
  it('sets the flair once per night, however often the state is loaded', async () => {
    const { game, actions, nextDay } = setup();
    await game.release('kasia', input);
    nextDay();
    await game.state('kasia');
    await game.state('kasia');
    await game.state('kasia');
    expect(actions.flairs).toHaveLength(1);
    expect(actions.flairs[0]!.text).toMatch(/Dynasty \d+|fossil/);
  });

  it('shares only a card built on the server, and only after a night was played', async () => {
    const { game, actions, nextDay } = setup();
    await game.release('kasia', input);
    const early = await game.share('kasia');
    expect(early.ok).toBe(false);
    nextDay();
    const shared = await game.share('kasia');
    expect(shared.ok).toBe(true);
    expect(actions.comments).toHaveLength(1);
    expect(actions.comments[0]!.text).toContain('Primordial 2026-12-02');
    expect((await game.share('nobody')).ok).toBe(false);
  });

  it('posts the daily Chronicle once', async () => {
    const { game, actions, nextDay } = setup();
    await game.release('kasia', input);
    nextDay();
    const first = await game.postChronicle();
    expect(first.ok).toBe(true);
    expect(actions.chronicles).toHaveLength(1);
    expect(actions.chronicles[0]!.title).toContain('2026-12-02');
    expect((await game.postChronicle()).ok).toBe(false);
    expect(actions.chronicles).toHaveLength(1);
  });

  it('writes the Chronicle from the gazette: title with the date, headline and every statistic', () => {
    const species = [...WILD_SPECIES];
    const gazette = buildGazette(simulate(species, environmentForDate('2026-12-02')), species, '2026-12-02');
    const post = buildChronicle(gazette, '2026-12-02');
    expect(post.title).toContain('2026-12-02');
    expect(post.body).toContain(gazette.headline);
    for (const stat of gazette.stats) expect(post.body).toContain(stat.label);
  });
});
