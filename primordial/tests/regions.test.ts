import { GameService, LEGACY_MAX, MemoryStore, REGION_SIZE, regionName, SHIELD_NIGHTS } from '../src/shared/game';
import { supplyScale } from '../src/shared/sim';

const input = (name: string) => ({ name, dna: { size: 2, speed: 2, armor: 4, senses: 2 }, diet: 'plants' });

function setup() {
  let current = new Date('2026-12-02T12:00:00Z');
  const game = new GameService(new MemoryStore(), () => current);
  return { game, nextDay: () => (current = new Date(current.getTime() + 86_400_000)) };
}

describe('regions', () => {
  it('fills regions of 40 in order, keeps each player in theirs, and keeps ecosystems apart', async () => {
    const { game } = setup();
    for (let i = 0; i < REGION_SIZE + 5; i++) await game.release(`p${String(i).padStart(2, '0')}`, input(`Beast ${i}`));
    const first = await game.state('p00');
    const last = await game.state(`p${REGION_SIZE + 4}`);
    expect(first.region.id).toBe(0);
    expect(last.region.id).toBe(1);
    expect(first.ecosystem.players).toBe(REGION_SIZE);
    expect(last.ecosystem.players).toBe(5);
    // Releasing again keeps the same region and does not take another place.
    await game.release('p00', input('Again'));
    expect((await game.state('p00')).region.id).toBe(0);
    expect((await game.state('stranger')).region.id).toBe(1); // a newcomer is shown the first region with room
    expect(regionName(0)).toBe('Mossy Basin');
    expect(regionName(12)).toBe('Mossy Basin 2');
  });

  it('every region resolves its own night, so nobody is left out however many players there are', async () => {
    const { game, nextDay } = setup();
    for (let i = 0; i < 90; i++) await game.release(`q${String(i).padStart(2, '0')}`, input(`Beast ${i}`));
    nextDay();
    for (const user of ['q00', 'q45', 'q89']) {
      const report = await game.report(user, '2026-12-02');
      expect(report).not.toBeNull();
      expect(report!.night.species.filter((s) => !s.wild).length).toBeLessThanOrEqual(REGION_SIZE);
    }
  });

  it('food grows slowly with the number of species, and never shrinks', () => {
    expect(supplyScale(6)).toBe(1);
    expect(supplyScale(12)).toBe(1);
    expect(supplyScale(48)).toBeCloseTo(2, 5);
    expect(supplyScale(300)).toBeGreaterThan(supplyScale(46));
  });
});

describe('a gentler start and a softer end', () => {
  it('shields a new player for three nights, one night at a time', async () => {
    const { game, nextDay } = setup();
    await game.release('kasia', input('Newbie'));
    expect((await game.state('kasia')).entry?.shielded).toBe(true);
    for (let night = 1; night <= SHIELD_NIGHTS; night++) {
      nextDay();
      const s = await game.state('kasia');
      expect(s.profile.shieldNights).toBe(Math.max(0, SHIELD_NIGHTS - night));
      await game.release('kasia', input('Newbie'));
      expect((await game.state('kasia')).entry?.shielded).toBe(night < SHIELD_NIGHTS);
    }
  });

  it('keeps a legacy when a lineage dies out: half the points earned, at most three', async () => {
    const { allBuilds, DIETS } = await import('../src/shared/dna');
    const { environmentForDate } = await import('../src/shared/environment');
    const { simulate } = await import('../src/shared/sim');
    const { WILD_SPECIES } = await import('../src/shared/wild');
    const candidates: { dna: ReturnType<typeof allBuilds>[number]; diet: (typeof DIETS)[number] }[] = [];
    for (const dna of allBuilds()) {
      for (const diet of DIETS) {
        const me = { id: 'u-kasia', name: 'x', owner: 'kasia', dna, diet, wild: false, evo: { size: 0, speed: 0, armor: 0, senses: 0, fertility: 0, endurance: 0 } };
        if (!simulate([...WILD_SPECIES, me], environmentForDate('2026-12-03')).results['u-kasia']!.survived) candidates.push({ dna, diet });
      }
    }
    expect(candidates.length).toBeGreaterThan(0);
    // The real night also has the other players in it, so try the doomed builds until one really dies.
    let after!: Awaited<ReturnType<typeof game0.state>>['profile'];
    let game0!: GameService;
    for (const doomed of candidates.slice(0, 25)) {
      const { game, nextDay } = setup();
      game0 = game;
      const store = (game as unknown as { store: MemoryStore }).store;
      await game.release('kasia', input('Veteran'));
      nextDay();
      await game.state('kasia');
      // Pretend the lineage has earned 9 points, then make the next night fatal.
      const raw = JSON.parse((await store.get('profile:kasia'))!) as Record<string, unknown>;
      raw.evoEarned = 9;
      raw.evoPoints = 9;
      raw.shieldNights = 0;
      await store.set('profile:kasia', JSON.stringify(raw));
      await game.release('kasia', { name: 'Last Stand', ...doomed });
      nextDay();
      after = (await game.state('kasia')).profile;
      if (after.extinctions === 1) break;
    }
    expect(after.extinctions).toBe(1);
    expect(after.evoPoints).toBe(LEGACY_MAX); // floor(9 / 2) = 4, capped at 3
    expect(after.lastLegacy).toBe(LEGACY_MAX);
    expect(after.evo.armor).toBe(0);
  });
});
