# Veo 3 prompts for the Primordial video

**Important:** the contest wants footage that shows the project working. Veo cannot reproduce the real interface (it garbles text and buttons), so use Veo only for the pixel-art scenes (the diorama, the creature, the extinction, the dawn). Screens such as Play now, the puzzle, the Hall and the Gazette must be **real screen recordings** of the demo post.

**How to keep Veo literal:** use image-to-video with a real screenshot as the first frame (crop out all UI first). Prepend the style block to every prompt.

## Style block (paste at the start of every prompt)
```
Strictly 16-bit pixel art in the style of this reference image. Chunky hard-edged pixels, no blur, no smoothing, no 3D, no photorealism, no film grain, no text, no letters, no logos, no UI. Limited palette: dark teal, cream, warm yellow, leaf green, grey-blue sky, icy blue water. Creatures are small side-view pixel sprites with a dark outline and a big white eye with a dark pupil. Locked camera, no zoom, no camera shake. 16:9, 8 seconds.
```

## Clip A: cold open, the night (0:00-0:04). First frame: crop of `screens/05-night-diorama.jpg` (the diorama strip only)
```
[style block] A crowd of tiny colourful pixel creatures wanders along an icy lake shore under a grey-blue sky with white pixel snowflakes. Where two creatures collide, a small yellow spark burst pops. A larger red creature chases a small green one, the green one vanishes in a quick puff of pixels, and a tiny pixel skull marker appears over the spot and blinks. Sound: quiet 8-bit chiptune pulse, a soft low synth drone, one short descending 8-bit blip when the creature vanishes.
```

## Clip B: your creature (0:09-0:16 background, optional). First frame: crop of the stage in `screens/03-design-creature.jpg`
```
[style block] The green side-view pixel creature with a small leaf on its head stands in the snowy scene and bobs gently in steps, like a classic game idle animation: a one-pixel bounce, its tail twitches, it blinks once. Pixel snowflakes drift slowly down. Nothing else changes. Sound: soft 8-bit chiptune melody, a tiny 8-bit "blip" on the blink.
```

## Clip C: extinction (0:32-0:39, optional). First frame: the stage from `screens/03-design-creature.jpg`
```
[style block] The green pixel creature stands still while the snow falls harder and the sky darkens by two palette steps. The creature slowly fades into a small pile of pixel bones on the ground, and a small cream pixel skull marker appears above it. Calm and a little sad, not scary. Sound: a slow descending 8-bit three-note motif, then silence.
```

## Clip D: another event (0:16-0:22, optional, no screenshot of it exists)
```
[style block] A pixel-art swamp at dusk: flat bands of dark green sky, murky teal water, a few pixel reeds swaying in steps, tiny colourful pixel creatures wading and bobbing. Occasional yellow spark bursts. Sound: bubbly 8-bit chiptune loop, soft water blips.
```

## Clip E: ending, the dawn (0:53-0:58). First frame: crop of the stage from `screens/03-design-creature.jpg`
```
[style block] The same green pixel creature, now standing on a meadow at sunrise: flat bands of warm yellow and pale blue sky, dark teal hills, a rising pixel sun. A tiny golden pixel star appears above the creature's head and blinks twice. Hopeful and quiet. Sound: warm rising 8-bit chiptune melody and one cheerful "level up" chime, then soft birdsong blips.
```

## Tips
- **Vertical version:** crop the first frame to 9:16 and replace `16:9` with `9:16` in the style block.
- **If it drifts** (smooth shading, extra limbs, text): add `Keep the exact pixel grid and palette of the first frame. Do not redraw the creature.` and regenerate; take 3-4 attempts and pick the most literal one.
- **Use only the best 4-5 seconds** of each clip; cut the rest in the editor.
- **Add all captions and the end card in the editor**, not in Veo, so the text uses the game's real font (Silkscreen).
- **Disclose it:** write in the video description that the pixel scenes are animated from real screenshots and that the interface shots are real recordings.

## Order in the video
A (cold open) → real recording of the Play tab → B (optional background for Play now) → real recordings of design, forecast, morning result, evolution → C (optional, at the extinction line) → real puzzle and Hall → E (ending) → end card.
