/** The narrator's text bank. Written like a nature documentary that has seen things. */

export type Vars = Record<string, string | number>;

/** Replaces {name} style placeholders. Throws on a placeholder with no value, so mistakes show up in tests. */
export function fill(template: string, vars: Vars): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => {
    const v = vars[key];
    if (v === undefined) throw new Error(`Missing value for {${key}} in: ${template}`);
    return String(v);
  });
}

export const LINES = {
  headline: {
    thrived: [
      'A triumph of questionable taste',
      'Evolution nods approvingly',
      'Your lineage is suddenly everywhere',
      'The neighbours are getting nervous',
      'A very good night to be you',
      'Rapid growth, no regrets',
    ],
    survived: [
      'Still here, still weird',
      'Alive, and mildly smug about it',
      'A quiet victory by not dying',
      'Survival: the ultimate achievement',
      'Another night, another heartbeat',
      'Nature checked in and moved on',
    ],
    barely: [
      'Hanging on by a claw',
      'The survivors would like a word',
      'Technically alive. Spiritually exhausted',
      'A very small, very stubborn crowd',
      'Down to the last brave few',
      'Not dead. Not great. Not dead.',
    ],
    extinct: [
      'The fossil record will remember. Briefly.',
      'A short but bold chapter',
      'Nature has left the chat',
      'Gone, but never forgotten (it was forgotten)',
      'The last one turned off the lights',
      'Evolution sends its condolences',
    ],
  },
  summary: {
    thrived: [
      'The {name} went from {start} to {end}, peaking at {peak}. Nobody asked them to be this successful.',
      'Population of the {name}: {start} to {end}. The word "boom" does not do it justice.',
      'From {start} to {end}: the {name} had a night people will talk about.',
      'The {name} grew to {end}. Somewhere, a calculator is sweating.',
    ],
    survived: [
      'The {name} went from {start} to {end}. A respectable night.',
      'Population of the {name}: {start} to {end}. Nothing to see here, and that is the good news.',
      'The {name} ended the night at {end}, which is more than zero. Zero is the benchmark.',
      'From {start} to {end}: the {name} made it look easy. It was not.',
    ],
    barely: [
      'The {name} dropped from {start} to {end}. The survivors would like it noted that they tried.',
      'From {start} to {end}. The {name} are living proof that "almost" is a strategy.',
      'The {name} are down to {end}. Every one of them has a story.',
      'Only {end} of the {name} remain. They are very close now.',
    ],
    extinct: [
      'The {name} lasted {day} of {steps} steps. Population {start} to 0.',
      'After {day} steps the last {name} gave up. Population {start} to 0.',
      'The {name} made it to step {day}, which is further than some. Population {start} to 0.',
      'Step {day} of {steps}: the final {name}. Population {start} to 0.',
    ],
  },
  eaten: [
    'Your biggest enemy: the {rival} ({owner}), who ate {n} of yours and did not even send a thank-you note.',
    'The {rival} ({owner}) treated your species as a buffet. {n} went missing.',
    '{n} of yours became lunch for the {rival} ({owner}). It was nothing personal. It was very personal.',
    'The {rival} ({owner}) found your species and kept finding it. {n} lost.',
    'A word on the {rival} ({owner}): they ate {n} of yours and returned for seconds.',
    'The {rival} ({owner}) hunted your lot with great enthusiasm. Toll: {n}.',
    'Of the {n} that never came home, every single one met the {rival} ({owner}).',
    'The {rival} ({owner}) would like to thank you for the {n} free meals.',
  ],
  starved: [
    'Food ran short, and so did patience.',
    'There was simply not enough dinner to go around.',
    'Hunger did the work that predators did not.',
    'The {name} looked at the empty plates and understood.',
    'An ecosystem has limits. The {name} found them with their stomachs.',
    'Somebody should have packed snacks.',
  ],
  hazard: [
    'Thin skin was not a good look today.',
    'The weather had opinions about your armor.',
    'The sky came down on the {name}, and the {name} had no hat.',
    'Armor is just a tiny wall. Yours was a tiny, tiny wall.',
    'Nature did not even need a predator. Just a bad day.',
  ],
  bitten: [
    'The {rival} ({owner}) took {n} of yours. You shrugged it off. Mostly.',
    'The {rival} ({owner}) ate {n} of yours and left the rest. A rare courtesy.',
    '{n} of yours met the {rival} ({owner}). The survivors have chosen not to discuss it.',
    'The {rival} ({owner}) took a bite out of the {name}: {n} of them, to be precise.',
    'Mild harassment from the {rival} ({owner}): {n} gone, spirits intact.',
  ],
  victim: [
    'Meanwhile you ate {n} of the {victim} ({owner}). Circle of life, extra crunchy.',
    'You ate {n} of the {victim} ({owner}). They saw it coming. They could not do anything about it.',
    'The {victim} ({owner}) lost {n} to your jaws. That is called an appetite.',
    'On the menu tonight: {n} of the {victim} ({owner}). The reviews were mixed.',
    'Your species ate {n} of the {victim} ({owner}) and felt nothing. Nature approves.',
    '{n} of the {victim} ({owner}) are now part of your story, in the most literal sense.',
  ],
  boom: [
    'At its peak the {name} reached {peak}. Someone should check the population counter for fun.',
    'The {name} hit {peak} at the height of the night. The grass noticed.',
    'A boom: {peak} of the {name} at once. A crowded night out.',
    'Peak population of the {name}: {peak}. They were everywhere. They were loud.',
    'For a while there were {peak} of the {name}, and nobody could find parking.',
  ],
  crash: [
    'The {name} peaked at {peak} and ended at {end}. A cautionary tale about peaking.',
    'From {peak} down to {end}: the {name} learned that what goes up goes eaten.',
    'Peak {peak}, final {end}. The {name} have thoughts about that.',
    'The party was big ({peak}) and the cleanup was bigger ({end} left).',
    'The {name} fell from {peak} to {end}. Gravity applies to populations too.',
  ],
  miracle: [
    'Only {end} of the {name} are left, and they are going to tell this story for generations.',
    'With {end} survivors, the {name} are officially a very exclusive club.',
    'The {name} ended on {end}. Against all odds. Against several predators.',
    'The last {end} of the {name} stood together. It was dramatic.',
  ],
  noprey: [
    'A hunter with no prey is just a very hungry shape. The {name} know the feeling.',
    'The {name} hunted all night and caught mostly hope.',
    'Not a single meal worth mentioning. The {name} are not complaining. They are very quiet.',
    'The {name} came, they saw, they went home hungry.',
  ],
  evolved: [
    'Evolution has been generous: {levels} upgrade levels and counting.',
    '{levels} levels of evolution on board. The {name} are not the same animals they were.',
    'Years of hard work (nights, really): {levels} levels of evolution.',
    'The {name} carry {levels} levels of upgrades. It shows.',
  ],
  shield: [
    'A first-timer shield took the edge off the predators. It will not last.',
    'Beginner luck: the predators held back a little. Nature remembers.',
    'The first night is gentler. After this, nobody is going to be nice.',
  ],
} as const;

/** Three lines for each of the 20 events, so every night has its own flavor. */
export const ENV_LINES: Record<string, string[]> = {
  calm: ['The weather did nothing, loudly.', 'A calm day. Everyone suspects something.', 'Nothing happened outside, and that was the problem.'],
  drought: ['Day of drought: the grass looked tired.', 'Dry as a bone, and the bones were dry too.', 'The plants gave up. The herbivores took it personally.'],
  ice: ['Another night in the ice age. The small ones shivered, the big ones enjoyed it.', 'Everything was frozen, including opinions.', 'Cold enough to make a fossil of a good mood.'],
  bloom: ['An algae bloom made dinner trivial. Enjoy it.', 'Green everywhere. Nobody had to try.', 'The water turned into soup, and everyone was invited.'],
  volcano: ['Ash fell all night and nobody liked it.', 'The volcano sneezed. Thin skin suffered.', 'Grey snow with a bad attitude.'],
  flood: ['A flood: everyone shared the same puddle and none of the manners.', 'The water rose. So did the stakes.', 'Hunters and hunted were suddenly neighbours.'],
  harvest: ['A bumper harvest, and the predators looked bored.', 'Plants everywhere. A very quiet kind of luxury.', 'The grass was generous. The grass has no plans.'],
  hunt: ['Predator season: the jaws were out in force.', 'Everyone that could bite, did bite.', 'A night for the brave, the fast and the lucky.'],
  heat: ['A heatwave made everything grumpy and slightly crispy.', 'The sun showed no mercy. Armor helped, shade helped more.', 'Hot, dry and tense. The kind of night that tests relationships.'],
  meteor: ['A small meteor fell and made its point.', 'Armor finally had its moment.', 'Sky rocks: not a great night to be soft.'],
  monsoon: ['Monsoon rain: the plants cheered, the rivers worried.', 'It rained so much even the fish complained.', 'Everything was wet and getting wetter.'],
  locusts: ['The locusts ate the salad, and then the rest of the salad.', 'A swarm passed through and left absolutely nothing.', 'Plants made a brief appearance and then did not.'],
  fog: ['Thick fog: hunting was mostly guessing.', 'Nobody could see. Everybody tried anyway.', 'A foggy night is great for sneaking and terrible for planning.'],
  coldsnap: ['A cold snap: short, rude and effective.', 'Winter dropped by unannounced.', 'It was cold. It was brief. It was personal.'],
  migration: ['A great migration passed by, and the predators noticed.', 'Hooves, dust and a lot of hungry eyes.', 'The herd was moving. So were the hunters.'],
  spring: ['Early spring: everything bloomed a bit too eagerly.', 'The grass overshot. Nobody complained.', 'A gentle night, for nature standards.'],
  dust: ['A dust storm: grit in every eye and armor in high demand.', 'The wind brought sand and zero sympathy.', 'You could taste the night. It tasted like dust.'],
  extinction: ['The Great Dying: everything went wrong at the same time.', 'A night remembered in the rocks.', 'The whole ecosystem blinked and half of it was gone.'],
  winter: ['Volcanic winter: the sky went dark and stayed dark.', 'No sun, no plants, no mercy.', 'A long, grey night with a long, grey future.'],
  golden: ['A golden age: a rare feast and a very full ecosystem.', 'Everything was easy and everyone is suspicious.', 'A golden night. Take notes. It will not last.'],
};

export const LINE_COUNT = (() => {
  let n = 0;
  const count = (v: unknown): void => {
    if (Array.isArray(v)) n += v.length;
    else if (v && typeof v === 'object') Object.values(v).forEach(count);
  };
  count(LINES);
  count(ENV_LINES);
  return n;
})();
