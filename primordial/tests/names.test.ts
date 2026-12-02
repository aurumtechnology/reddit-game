import { checkName, randomName } from '../src/shared/names';

describe('species names', () => {
  it('cleans good names and rejects bad length, characters and blocked words', () => {
    expect(checkName('  Armored   Pancake ')).toEqual({ ok: true, name: 'Armored Pancake' });
    expect(checkName('ab').ok).toBe(false);
    expect(checkName('<script>').ok).toBe(false);
    expect(checkName('Big Sh1t').ok).toBe(false);
  });

  it('random names always pass the filter', () => {
    for (let i = 0; i < 300; i++) expect(checkName(randomName(i)).ok).toBe(true);
  });
});
