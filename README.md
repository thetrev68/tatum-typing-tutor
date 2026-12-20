# Critter Rescue

A browser game for first-grade typing and reading practice. Type eight words to move the mascot along the trail and rescue a fox, rabbit, or owl.

- Each round starts with shorter words and builds to longer ones. Every finished word moves the mascot forward.
- The on-screen keyboard highlights the next letter after two seconds on the same letter. Use a physical keyboard or tap the keys on screen.
- Use **Say** to hear the current word. The game prefers a female English voice when one is available.
- **Your Stats** keeps completed rounds, words, accuracy, and best streak on the device. The installed game can play offline after its first load.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run lint` to check the source and `npm run build` for the production build.

## Build for 3C Ranch

Keep the game's editable source in this repository. Run `npm ci` and
`npm run build:ranch` to produce `dist-ranch/`, built for the ranch site's
`/critter-rescue/` path. Install the complete output directory at
`3cranchtx/var/games/critter-rescue/` to enable the game on the Ranch Games menu.
**Back to Games** returns to `/games/` when online.
The Ranch repository's `apps/game/README.md` covers its deployment and checks.

The public game keeps scores and preferences in the current browser. Its
offline worker caches the game files under `/critter-rescue/`.
