# Primordial: demo video script (under 60 seconds)

The video is optional but helps judges who play only briefly. It must be under one minute, show the game running on the device it was built for, and be public on YouTube, Vimeo, Facebook Video or Youku.

**Rule of this video: it must look exactly like the game.** Everything except the optional cold open is a real screen recording of the demo post. Reference screenshots are in `screens/` (390 px wide, like a phone).

## The pitch in one line
**"Every night, a whole subreddit's creatures fight to survive. Yours is one of them."**

## Look bible (what "exactly like the game" means)
- **Palette:** background `#121f1d`, panels `#1b3330` and `#254640`, outlines `#0b1413`, text cream `#f5eed8`, muted green-grey `#9db8ac`, accent yellow `#ffd23f`, leaf green `#7bd88f`, danger coral `#ff7a6b`.
- **Type:** the pixel font Silkscreen, uppercase, for the logo, headings, buttons and tab bar. Body text is a monospace font.
- **Shapes:** hard edges, no rounded corners, no blur. Chunky 4 px dark outlines and stepped shadows on every panel and button.
- **Creatures:** pixel sprites in side view with a dark outline, a big white eye with a dark pupil, a tail, and a small leaf, fin or horn depending on the traits. Skin pattern differs per species (see `03-design-creature.jpg` and `09-watch-last-night.jpg`).
- **Backdrops:** each event has its own pixel scene: flat bands of sky, ground and water, tiny square snowflakes or sparks. The ice-age scene is grey-blue sky with white pixel snow and blue water strips.
- **The night diorama:** a wide strip where a crowd of tiny colourful creatures wanders, yellow burst sparks mark hits, and a small marker appears over an extinction (see `05-night-diorama.jpg`).
- **UI chrome:** top status chips, a yellow active tab at the bottom (Play, Puzzle, Hall, Watch, 5 nights), a black "THRIVING" verdict box on the result card.

## Format
- Record the demo post on a phone, or in a browser window about 420 px wide. Show the cursor or touches.
- Sound: the game's own 8-bit sounds (turn the speaker icon on) or a royalty-free track. No music you do not own.
- English on-screen text and voiceover. Short sentences, big captions, one idea per shot.
- Cut every wait. Speed the diorama replay to 2x if needed.

## Storyboard
| Time | Shot (all real recording unless marked) | Reference | On-screen text | Voiceover |
|---|---|---|---|---|
| 0:00-0:04 | Cold open: the night diorama in full screen, crowd and yellow hit sparks, then a marker over a lost creature | `05-night-diorama.jpg`, `09-watch-last-night.jpg` | "Last night, species died." | "Every night, creatures fight to survive on Reddit." |
| 0:04-0:09 | Post in the feed, open the game, Play tab with logo and status chips | `01-play-tab-result-card.jpg` | "Primordial" | "This is Primordial: a daily evolution game inside a Reddit post." |
| 0:09-0:16 | Design screen: the creature in its scene, change one DNA point so the sprite changes. Show Play now at the top first | `03-design-creature.jpg`, `04-design-traits-diet-habitat.jpg` | "Play now, or design your own" | "One tap, and your creature is in the wild. Or spend ten DNA points and draw your own." |
| 0:16-0:22 | Scroll to diet, habitat chips and the forecast line | `04-design-traits-diet-habitat.jpg` | "Pick a habitat. Beat the forecast." | "Pick a habitat. Check the forecast. It might be wrong." |
| 0:22-0:32 | Morning: result card with THRIVING, rival of the night, the story, the diorama replay | `01-play-tab-result-card.jpg`, `05-night-diorama.jpg` | "Every morning, the story" | "In the morning, a nature documentary tells what happened. Who ate whom. Who is hunting you." |
| 0:32-0:39 | Evolution panel: spend a point, unlock an ability, a gold star on the sprite | `02-evolution-panel.jpg` | "Survive to evolve" | "Survive, and you evolve. Die, and you become a fossil other players can find." |
| 0:39-0:46 | Puzzle tab: today's rule, run the night, leaderboard | `06-daily-puzzle.jpg` | "A new puzzle every day" | "And every day a new puzzle, with one rule for everyone." |
| 0:46-0:53 | Hall tab: Gazette headline and stats, leaderboards, feuds | `07-hall-gazette.jpg`, `08-hall-hunters-feuds.jpg` | "One ecosystem per subreddit" | "One ecosystem, shared by the whole subreddit. Every week, a new era." |
| 0:53-0:58 | Back to Play with the tab bar; end card drawn in the game's own style (dark teal, yellow Silkscreen text) | `01-play-tab-result-card.jpg` | "Primordial. Will yours make it to morning?" | "Will yours make it to morning?" |

If you submit the version **without** the newest features, drop the 0:16-0:22 and 0:39-0:46 shots and the line about the weekly era.

## Veo 3 (optional, only for the 0:00-0:04 cold open)
Veo invents pixels, so it can drift from the game. To keep it literal, **do not use text-to-video alone**. Use image-to-video with a real screenshot as the first frame.

1. Crop `05-night-diorama.jpg` to the wide diorama strip (about 16:9 or 9:16, no UI around it).
2. Give it to Veo 3 as the starting image and use this prompt:

```
Animate this exact pixel-art scene. Keep the art style identical to the image: same chunky hard-edged pixels, same colour palette (grey-blue sky, white pixel snow, blue water strips, small colourful pixel creatures), no blur, no smoothing, no 3D, no photorealism, no text, no logos. The small creatures wander back and forth, a few yellow spark bursts pop where they collide, and one creature disappears in a quick puff of pixels. Locked camera, no zoom. Sound: quiet 8-bit chiptune pulse and a short descending 8-bit blip when the creature disappears. 16:9, 8 seconds.
```

3. Keep only the best 4 seconds. If the result drifts from the screenshot, discard it and use the real recording of the diorama instead (the recording is always the safer choice and counts as proof the game works).
4. For a vertical video, crop the screenshot to 9:16 and add `Vertical 9:16 framing.` to the prompt.

Add a short line in the video description that the cold open is animated from a real screenshot, so nobody is misled about what the app does.

## Editing
1. Put the shots in the order of the table. Trim waits, speed long replays to 2x.
2. Captions: Silkscreen-style pixel font if you have one (it is free and open source), cream text `#f5eed8` with a dark outline `#0b1413`, 2-3 seconds each.
3. Voiceover plus quiet 8-bit music under it. Keep the voice clear above the music.
4. Export MP4 (H.264, 1080p), under 60 seconds, ideally 55-58.

## Recording checklist
- [ ] The demo post is public, and the subreddit has fewer than 200 members.
- [ ] The mod menu "Primordial: add 5 demo nights" has been used, so the ecosystem, Gazette and leaderboards are full (see `demo-seeding.md`).
- [ ] Your own account has released a species and read a report, so the result card, nemesis and evolution panel have content.
- [ ] Sound on for the recording, volume balanced; no personal data or real usernames of friends on screen (demo players are fictional `demo-*`).
- [ ] Length under 60 seconds; upload as public; paste the link into the submission form.
