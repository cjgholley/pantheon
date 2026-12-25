# Pantheon

A stick-figure fighting game set in the Bronze Age Near East. Six mortal heroes awaken into giant gods. This is a trial version.

**Play it:** open `index.html` in Chrome. There is nothing to install or build. Keyboard, gamepad and touch all work, and two people can share one keyboard.

| Hero | From | Class | Awakens into |
|---|---|---|---|
| Ramesses II | Egypt | Striker | Anubis |
| Gilgamesh | Sumer | Titan | Shamash |
| Tukulti-Ninurta | Assyria | Caster | Ninurta |
| Hupasiya | Hittite Anatolia | Trickster | Tarhunna |
| Hammurabi | Babylon | Arbiter | Marduk |
| Baal | Canaan | Special | Baal Unbound |

The controls are in the game under **Controls and moves**.

## Put it on a website

Turn on GitHub Pages (Settings, Pages, Deploy from a branch, `main`, `/ (root)`), then either link to the page:

```html
<a href="https://cjgholley.github.io/pantheon/">Play Pantheon</a>
```

or show the game inside another page:

```html
<iframe src="https://cjgholley.github.io/pantheon/" title="Pantheon" allow="gamepad; fullscreen; autoplay" style="width:100%;height:min(90vh,760px);border:0"></iframe>
```

## Files

| File | What it holds |
|---|---|
| `heroes.js` | The classes and every hero. Start here to change speed, power, moves or colours |
| `fighters.js` | Combat rules, every Throw and Art, the computer opponent |
| `poses.js` | Poses and strike templates |
| `neareast.js` | The heroes' own moves, helpers and held attacks |
| `awakening.js`, `newcomers.js`, `gods.js` | Gods, looks, weapons and arenas |
| `ultimates.js`, `epics.js` | The ultimates, told in scenes |
| `armor.js` | The armor bar, and every hero's kilt, belt, shoulder cap and arm bands |
| `aether.js` | The gods' shimmer |
| `render.js` | Drawing, effects, health bars |
| `game.js` | Rounds, controls, sound, menus |

`AWAKEN` and `AWAKE_FOR` near the top of `fighters.js` set how easy it is to awaken and how long it lasts (60 = one second).
