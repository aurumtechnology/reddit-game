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
      'Population explosion, zero apologies',
      'The family reunion got out of hand',
      'Your lineage is eating the map',
      'More of you than the ecosystem ordered',
    ],
    survived: [
      'Still here, still weird',
      'Alive, and mildly smug about it',
      'A quiet victory by not dying',
      'Survival: the ultimate achievement',
      'Another night, another heartbeat',
      'Nature checked in and moved on',
      'Quietly, stubbornly alive',
      'A solid night and a solid sleep',
      'Nothing dramatic. Everything fine',
      'The bar was survival. Bar cleared',
    ],
    barely: [
      'Hanging on by a claw',
      'The survivors would like a word',
      'Technically alive. Spiritually exhausted',
      'A very small, very stubborn crowd',
      'Down to the last brave few',
      'Not dead. Not great. Not dead.',
      'That was uncomfortably close',
      'Alive on a technicality',
      'The last few clung on, and that counts',
      'A photo finish with the grim reaper',
    ],
    extinct: [
      'The fossil record will remember. Briefly.',
      'A short but bold chapter',
      'Nature has left the chat',
      'Gone, but never forgotten (it was forgotten)',
      'The last one turned off the lights',
      'Evolution sends its condolences',
      'The last one closed the door',
      'Chapter over. Fossil pending',
      'A short story with a sudden ending',
      'Today\'s lesson: the world bites back',
    ],
  },
  summary: {
    thrived: [
      'The {name} went from {start} to {end}, peaking at {peak}. Nobody asked them to be this successful.',
      'Population of the {name}: {start} to {end}. The word "boom" does not do it justice.',
      'From {start} to {end}: the {name} had a night people will talk about.',
      'The {name} grew to {end}. Somewhere, a calculator is sweating.',
      'The {name} swelled from {start} to {end}. The neighbours have filed a complaint.',
      '{start} became {end}. The {name} are having a very good time.',
      'The {name} ended on {end} after starting at {start}. Show-offs.',
    ],
    survived: [
      'The {name} went from {start} to {end}. A respectable night.',
      'Population of the {name}: {start} to {end}. Nothing to see here, and that is the good news.',
      'The {name} ended the night at {end}, which is more than zero. Zero is the benchmark.',
      'From {start} to {end}: the {name} made it look easy. It was not.',
      'The {name} finished at {end}, up or down from {start}, and still standing.',
      '{start} to {end}. The {name} did the one thing that counts: they stayed.',
      'A steady night for the {name}: {start} to {end}.',
    ],
    barely: [
      'The {name} dropped from {start} to {end}. The survivors would like it noted that they tried.',
      'From {start} to {end}. The {name} are living proof that "almost" is a strategy.',
      'The {name} are down to {end}. Every one of them has a story.',
      'Only {end} of the {name} remain. They are very close now.',
      'From {start} to {end}: the {name} are a rumour with a pulse.',
      'The {name} shrank to {end}. The ones left are very good at hiding.',
      '{end} of the {name} remain. Count them twice, it is quick.',
    ],
    extinct: [
      'The {name} lasted {day} of {steps} steps. Population {start} to 0.',
      'After {day} steps the last {name} gave up. Population {start} to 0.',
      'The {name} made it to step {day}, which is further than some. Population {start} to 0.',
      'Step {day} of {steps}: the final {name}. Population {start} to 0.',
      'The {name} fell at step {day} of {steps}. Population {start} to 0.',
      'Step {day}: the {name} ran out of everything. Population {start} to 0.',
      'The {name} are gone after {day} steps. Population {start} to 0.',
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
    'The {rival} ({owner}) took {n} of yours and made it look easy.',
    '{n} of yours ended up inside the {rival} ({owner}). Statistically unlucky.',
    'If you wondered who to blame: the {rival} ({owner}), {n} bites worth.',
    'The {rival} ({owner}) arrived hungry and left with {n} of yours.',
  ],
  starved: [
    'Food ran short, and so did patience.',
    'There was simply not enough dinner to go around.',
    'Hunger did the work that predators did not.',
    'The {name} looked at the empty plates and understood.',
    'An ecosystem has limits. The {name} found them with their stomachs.',
    'Somebody should have packed snacks.',
    'Hunger won, and it did not even have to try.',
    'The pantry was empty and the {name} noticed too late.',
    'Not a predator in sight. Just a very quiet stomach.',
    'Nobody ate the {name}. Nothing ate them either, which was the problem.',
  ],
  hazard: [
    'Thin skin was not a good look today.',
    'The weather had opinions about your armor.',
    'The sky came down on the {name}, and the {name} had no hat.',
    'Armor is just a tiny wall. Yours was a tiny, tiny wall.',
    'Nature did not even need a predator. Just a bad day.',
    'The night itself was the predator.',
    'Soft bodies and hard weather do not mix.',
    'The {name} were not built for this sky.',
    'Armor would have been a good idea. Armor is always a good idea.',
  ],
  bitten: [
    'The {rival} ({owner}) took {n} of yours. You shrugged it off. Mostly.',
    'The {rival} ({owner}) ate {n} of yours and left the rest. A rare courtesy.',
    '{n} of yours met the {rival} ({owner}). The survivors have chosen not to discuss it.',
    'The {rival} ({owner}) took a bite out of the {name}: {n} of them, to be precise.',
    'Mild harassment from the {rival} ({owner}): {n} gone, spirits intact.',
    'The {rival} ({owner}) nibbled {n} off the {name}. Rude, but survivable.',
    '{n} of yours ended up on the {rival}\'s ({owner}) plate.',
    'A few {name} met the {rival} ({owner}): {n} in all. The rest kept running.',
  ],
  victim: [
    'Meanwhile you ate {n} of the {victim} ({owner}). Circle of life, extra crunchy.',
    'You ate {n} of the {victim} ({owner}). They saw it coming. They could not do anything about it.',
    'The {victim} ({owner}) lost {n} to your jaws. That is called an appetite.',
    'On the menu tonight: {n} of the {victim} ({owner}). The reviews were mixed.',
    'Your species ate {n} of the {victim} ({owner}) and felt nothing. Nature approves.',
    '{n} of the {victim} ({owner}) are now part of your story, in the most literal sense.',
    'Your jaws found the {victim} ({owner}): {n} of them.',
    '{n} of the {victim} ({owner}) met you. They did not enjoy the introduction.',
    'The {victim} ({owner}) paid {n} to your hunger tonight.',
  ],
  boom: [
    'At its peak the {name} reached {peak}. Someone should check the population counter for fun.',
    'The {name} hit {peak} at the height of the night. The grass noticed.',
    'A boom: {peak} of the {name} at once. A crowded night out.',
    'Peak population of the {name}: {peak}. They were everywhere. They were loud.',
    'For a while there were {peak} of the {name}, and nobody could find parking.',
    '{peak} of the {name} at the peak. A crowd like that gets noticed.',
    'The {name} peaked at {peak}. The ecosystem felt it.',
    'At the top of the night: {peak} of the {name}, all talking at once.',
  ],
  crash: [
    'The {name} peaked at {peak} and ended at {end}. A cautionary tale about peaking.',
    'From {peak} down to {end}: the {name} learned that what goes up goes eaten.',
    'Peak {peak}, final {end}. The {name} have thoughts about that.',
    'The party was big ({peak}) and the cleanup was bigger ({end} left).',
    'The {name} fell from {peak} to {end}. Gravity applies to populations too.',
    'Peak {peak}, then the floor fell out: {end} left.',
    'The {name} soared to {peak} and landed on {end}.',
    'A big party ({peak}), a hard morning ({end}).',
  ],
  miracle: [
    'Only {end} of the {name} are left, and they are going to tell this story for generations.',
    'With {end} survivors, the {name} are officially a very exclusive club.',
    'The {name} ended on {end}. Against all odds. Against several predators.',
    'The last {end} of the {name} stood together. It was dramatic.',
    '{end} of the {name} made it through. Nobody can explain how.',
    'The {name} are down to {end}, and they are not sorry.',
  ],
  noprey: [
    'A hunter with no prey is just a very hungry shape. The {name} know the feeling.',
    'The {name} hunted all night and caught mostly hope.',
    'Not a single meal worth mentioning. The {name} are not complaining. They are very quiet.',
    'The {name} came, they saw, they went home hungry.',
    'The {name} found no one worth hunting. Awkward.',
    'Plenty of teeth, no dinner. The {name} sighed.',
  ],
  evolved: [
    'Evolution has been generous: {levels} upgrade levels and counting.',
    '{levels} levels of evolution on board. The {name} are not the same animals they were.',
    'Years of hard work (nights, really): {levels} levels of evolution.',
    'The {name} carry {levels} levels of upgrades. It shows.',
    '{levels} levels of upgrades: the {name} are a different animal now.',
    'Nights of survival turned into {levels} levels. Evolution keeps receipts.',
  ],
  shield: [
    'A first-timer shield took the edge off the predators. It will not last.',
    'Beginner luck: the predators held back a little. Nature remembers.',
    'The first night is gentler. After this, nobody is going to be nice.',
    'The beginner shield worked overtime tonight.',
    'For one more night the predators politely looked away.',
  ],
} as const;

/** Three lines for each of the 20 events, so every night has its own flavor. */
export const ENV_LINES: Record<string, string[]> = {
  calm: ['The weather did nothing, loudly.', 'A calm day. Everyone suspects something.', 'Nothing happened outside, and that was the problem.', 'Calm. Suspiciously, professionally calm.', 'Not a thing happened. Everyone watched the sky anyway.'],
  drought: ['Day of drought: the grass looked tired.', 'Dry as a bone, and the bones were dry too.', 'The plants gave up. The herbivores took it personally.', 'Drought again: the ground cracked and so did tempers.', 'Every leaf was a negotiation.'],
  ice: ['Another night in the ice age. The small ones shivered, the big ones enjoyed it.', 'Everything was frozen, including opinions.', 'Cold enough to make a fossil of a good mood.', 'The ice age rolled on, and the small ones did not enjoy it.', 'Frost on everything, including the jokes.'],
  bloom: ['An algae bloom made dinner trivial. Enjoy it.', 'Green everywhere. Nobody had to try.', 'The water turned into soup, and everyone was invited.', 'The bloom turned the water green and lunch free.', 'So much algae that even the picky ones ate.'],
  volcano: ['Ash fell all night and nobody liked it.', 'The volcano sneezed. Thin skin suffered.', 'Grey snow with a bad attitude.', 'Ash in the air, ash on the plants, ash in every opinion.', 'The mountain coughed again. Thin skin took the hit.'],
  flood: ['A flood: everyone shared the same puddle and none of the manners.', 'The water rose. So did the stakes.', 'Hunters and hunted were suddenly neighbours.', 'The flood mixed up the neighbours. Hunters and prey bumped into each other.', 'Water everywhere and nowhere to hide.'],
  harvest: ['A bumper harvest, and the predators looked bored.', 'Plants everywhere. A very quiet kind of luxury.', 'The grass was generous. The grass has no plans.', 'A harvest so big it embarrassed the predators.', 'Plenty for everyone, which is a rare sentence.'],
  hunt: ['Predator season: the jaws were out in force.', 'Everyone that could bite, did bite.', 'A night for the brave, the fast and the lucky.', 'Predator season: if it could chase, it did.', 'Teeth were the fashion of the night.'],
  heat: ['A heatwave made everything grumpy and slightly crispy.', 'The sun showed no mercy. Armor helped, shade helped more.', 'Hot, dry and tense. The kind of night that tests relationships.', 'The heat did not break. Neither did the grumpiness.', 'Shade was currency tonight.'],
  meteor: ['A small meteor fell and made its point.', 'Armor finally had its moment.', 'Sky rocks: not a great night to be soft.', 'A rock fell from the sky and rearranged priorities.', 'Armor mattered. A lot.'],
  monsoon: ['Monsoon rain: the plants cheered, the rivers worried.', 'It rained so much even the fish complained.', 'Everything was wet and getting wetter.', 'More rain. The plants applaud, the shore does not.', 'The monsoon made everything lush and slightly dangerous.'],
  locusts: ['The locusts ate the salad, and then the rest of the salad.', 'A swarm passed through and left absolutely nothing.', 'Plants made a brief appearance and then did not.', 'The locusts cleaned out the pantry. Again.', 'What was green is now a rumour.'],
  fog: ['Thick fog: hunting was mostly guessing.', 'Nobody could see. Everybody tried anyway.', 'A foggy night is great for sneaking and terrible for planning.', 'In the fog, everything was a maybe.', 'Hunters sniffed the grey and hoped for the best.'],
  coldsnap: ['A cold snap: short, rude and effective.', 'Winter dropped by unannounced.', 'It was cold. It was brief. It was personal.', 'The cold snap came and went like a rude guest.', 'A shiver of a night.'],
  migration: ['A great migration passed by, and the predators noticed.', 'Hooves, dust and a lot of hungry eyes.', 'The herd was moving. So were the hunters.', 'The herd thundered by and the hunters took notes.', 'A busy night on the plains.'],
  spring: ['Early spring: everything bloomed a bit too eagerly.', 'The grass overshot. Nobody complained.', 'A gentle night, for nature standards.', 'Spring was early and a little too excited.', 'Leaves everywhere, nerves nowhere.'],
  dust: ['A dust storm: grit in every eye and armor in high demand.', 'The wind brought sand and zero sympathy.', 'You could taste the night. It tasted like dust.', 'Dust in every gap. Armor was the star.', 'The storm scraped everything soft.'],
  extinction: ['The Great Dying: everything went wrong at the same time.', 'A night remembered in the rocks.', 'The whole ecosystem blinked and half of it was gone.', 'The Great Dying took its share and then some.', 'Only the lucky and the tough remember this night.'],
  winter: ['Volcanic winter: the sky went dark and stayed dark.', 'No sun, no plants, no mercy.', 'A long, grey night with a long, grey future.', 'The volcanic winter dimmed the day and thinned the herds.', 'A night as dark as the days around it.'],
  golden: ['A golden age: a rare feast and a very full ecosystem.', 'Everything was easy and everyone is suspicious.', 'A golden night. Take notes. It will not last.', 'Golden age: the table was full and nobody had to fight.', 'It was abundant, and everyone knows abundance ends.'],
};

/** One line about the night's weather (the small tweak on top of the event). */
export const MODIFIER_LINES: Record<string, string[]> = {
  moon: ['A bright moon lit the whole scene, and the hunters were grateful.', 'The moon was out, so nothing could hide.', 'Silver light on the plain: good for hunting, bad for sneaking.'],
  overcast: ['An overcast sky dimmed the plants and the hunters alike.', 'Grey clouds sat low. Everybody moved a little slower.', 'The sky stayed shut. The plants did not enjoy it.'],
  humid: ['Humid air made the plants sprout a bit more.', 'It was muggy, and the plants loved it.', 'Warm, wet air: a small gift for the herbivores.'],
  wind: ['A strong wind chilled the small ones and tested the thin-skinned.', 'The wind never let up, and it did not care who you were.', 'Gusts all night: not great for anything light.'],
  warm: ['A warm night took the edge off the cold.', 'The air stayed mild, which helped the small bodies.', 'No frost tonight. The little ones breathed out.'],
};

export const LINE_COUNT = (() => {
  let n = 0;
  const count = (v: unknown): void => {
    if (Array.isArray(v)) n += v.length;
    else if (v && typeof v === 'object') Object.values(v).forEach(count);
  };
  count(LINES);
  count(ENV_LINES);
  count(MODIFIER_LINES);
  return n;
})();
