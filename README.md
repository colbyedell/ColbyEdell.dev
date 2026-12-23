# ColbyEdell.dev

Static site, no build step. Plain HTML, CSS and ES modules, so it runs on GitHub Pages as-is.

## Christmas gift games

Each family member opens a link, plays a one-minute mini-game made for them, and unlocks their gift.

```
christmas/
  2026/
    index.html      the tree: one gift box per person
    play.html       play.html?who=<id>  →  intro → game → gift reveal
    gifts.js        ★ who gets what. The only file to edit for content.
    core/           shared engine (stage scaling, sound, confetti, intro, reveal)
    games/          one <name>.js + <name>.css per mini-game
```

### Run it locally

ES modules need a web server (opening the file directly won't work):

```
npx http-server . -c-1
```

Then open `http://localhost:8080/christmas/2026/`.
(Avoid `npx serve`: its clean-URL redirect drops the `?who=` part of the link.)

Handy while testing: `play.html?who=dad&skip=1` jumps straight to the gift reveal.
The tiny "reset" link at the bottom right of the tree marks every gift as unopened again.

### Change a gift

Edit that person's `gift` block in `gifts.js` (emoji, title, tagline, details, confetti).

### Add a game

Create `games/<name>.js` (and optionally `games/<name>.css`), then set `game: '<name>'` on a recipient.

```js
export const meta = { title: '🎯 Name', howTo: 'One sentence telling them what to do.' };

// Build the game inside `root` (an empty 1280×720 element).
// Resolve the promise when the game and its outro animation are finished;
// the shared gift reveal runs next.
export async function play(root, { recipient, options }) { ... }
```

House rules that keep the games fun on the day:

- Under a minute, mouse only, and impossible to lose. Wrong moves get a joke, not a penalty.
- An instruction banner (`.hint`) is always on screen saying what to do next.
- Everything is laid out on a fixed 1280×720 stage that scales to the window, so use plain pixel positions.
  For pointer positions use `stagePoint(event)` from `core/dom.js`.
- Scope every CSS rule under the class the game adds to `root` (e.g. `.grill ...`).

### Next year

Copy `christmas/2026` to `christmas/2027`, update `YEAR`, `TITLE` and the recipients in `gifts.js`, and swap games in or out.
Each year is self-contained, so old years keep working as an archive.
