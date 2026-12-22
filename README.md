# Inkstorm Pantheon: heroes test

A small test of the new design: nine mortal heroes who awaken into gods. It is separate from the main game.

Open `index.html` in Chrome. No install and no build step.

| File | What it holds |
|---|---|
| `heroes.js` | The four classes and nine heroes. Start here to change speed, power, moves or colours |
| `awakening.js` | The giant around the hero, new gods, looks, weapons, ultimates and arenas |
| `fighters.js` | Combat rules, every Throw and Art, the computer opponent |
| `poses.js` | Poses and strike templates |
| `gods.js`, `ultimates.js` | Gods and ultimates from the main game |
| `render.js` | Drawing, effects, health bars |
| `game.js` | Rounds, controls, sound, menus |

To change awakening, edit `AWAKEN` (health needed, out of 1000) and `AWAKE_FOR` (length, 60 = one second) near the top of `fighters.js`.
