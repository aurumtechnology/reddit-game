import { GameService, MemoryStore } from '../src/shared/game';
import { pilotNight } from '../src/shared/pilot';

const input = { name: 'Armored Pancake', dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' };

function setup() {
  let current = new Date('2026-12-02T12:00:00Z');
  const game = new GameService(new MemoryStore(), () => current);
  return { game, nextDay: () => (current = new Date(current.getTime() + 86_400_000)) };
}

describe('spectator mode', () => {
  it('shows the made-up sample night when no real night exists, the same way every time', async () => {
    const { game } = setup();
    await game.state('kasia'); // opening the game must not turn an empty night into "last night"
    const a = await game.spectate();
    expect(a.sample).toBe(true);
    expect(a.report.dayKey).toBe('sample');
    expect(a.report.chart.length).toBeGreaterThan(5);
    expect(a.star.name.length).toBeGreaterThan(2);
    expect(await game.spectate()).toEqual(a);
    expect(pilotNight().species.length).toBeGreaterThan(5);
    // The Hall of Fame front page falls back to the sample night too.
    expect((await game.hall()).gazette?.headline.length).toBeGreaterThan(5);
  });

  it('shows the last real night once there is one, and changes nothing about any player', async () => {
    const { game, nextDay } = setup();
    await game.release('kasia', input);
    nextDay();
    await game.state('kasia'); // resolves the night and applies it to kasia once
    const before = (await game.state('kasia')).profile;
    const watched = await game.spectate();
    expect(watched.sample).toBe(false);
    expect(watched.report.dayKey).toBe('2026-12-02');
    expect((await game.state('kasia')).profile).toEqual(before);
    expect((await game.state('stranger')).profile.nights).toBe(0);
  });
});
