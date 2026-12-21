# The Lit Path

[![CI](https://github.com/RhoneLachner/lit-path-game/actions/workflows/ci.yml/badge.svg)](https://github.com/RhoneLachner/lit-path-game/actions/workflows/ci.yml)

A game by Rhone Lachner · v132

Guide a lost fox cub through The Hollow and the Shrine of Winds. Ring the summit bell to call his mother home. The journey explores the psychology of trading through the choices you make under pressure. Coins record the outcome. Aura reflects how consistently you followed your plan.

## Play

Once the site is published, play in a browser at [rhonelachner.github.io/lit-path-game](https://rhonelachner.github.io/lit-path-game/).

If you downloaded the release ZIP, unzip it and open `dist/index.html` in a browser. The file includes the game, artwork, fonts, music, and sound effects. It works offline. If the browser asks for a gesture to enable audio, select **Begin**.

The leaderboard saves scores in the current browser. A different device or a different site origin has its own scores.

## Run from source

Use Node.js 18 or later with npm. There are no package dependencies to install. Run these commands from the folder containing `package.json`.

| Command | Result |
| --- | --- |
| `npm start` | Build the game and serve it at [127.0.0.1:4173](http://127.0.0.1:4173/). Stop with Ctrl+C. |
| `npm run build` | Create or replace the self-contained `dist/index.html`. |
| `npm test` | Check the embedded assets, gameplay rules, leaderboard, page turns, and reunion sequence. |

After editing a file, run `npm run build` and refresh the browser. Set the `PORT` environment variable to change the local port.

## Project layout

| Location | Contents |
| --- | --- |
| `src/index.html`, `src/styles.css` | HTML template and interface styles |
| `src/game/` | Journey state, configuration, and scoring |
| `src/hollow/`, `src/shrine/` | Chapter scenes, prompts, and encounters |
| `src/cinematics/` | Intro and reunion sequences |
| `src/render/`, `src/ui/` | Canvas drawing, camera, controls, dialogue, and meters |
| `src/results/` | Leaderboard, lessons book, and credits |
| `src/audio/` | Mixer, cues, mute control, and soundtrack configuration |
| `assets/` | Images, fonts, music, and effects |
| `scripts/`, `tests/` | Build, local preview server, and tests |
| `.github/workflows/` | Continuous integration and GitHub Pages deployment |

## Architecture

The game is plain JavaScript with no framework and no runtime dependencies. It draws to a single 2D canvas, plays music and effects through the Web Audio API, and stores the leaderboard in `localStorage`.

`scripts/build.mjs` produces one self-contained HTML file:

1. **Scripts.** The browser scripts run in one private scope. The build joins them in the order listed in `src/order.json` and wraps them in a single strict-mode function. Each file, and then the joined bundle, is syntax-checked before anything is written. Add new game scripts to that list.
2. **Artwork and fonts.** Every `assets/images/` and `assets/fonts/` path in the scripts and styles is replaced with a base64 `data:` URI.
3. **Music.** The four tracks and mix levels in `src/audio/soundtrack.json` are embedded as JSON in the page.
4. **Effects.** The sound effects are embedded as `SOUND_BANK` at the `// @sound-bank` marker in `src/game/config.js`.
5. **Output.** The result is written to `dist/index.html`, about 61 MB. The build fails if any template marker is left unfilled.

The page makes no network requests and uses no absolute paths. It runs the same way from a local file, from `npm start`, or under a subpath such as a GitHub Pages project URL. Changes made directly in `dist/` will be overwritten on the next build.

## Testing

`npm test` runs the Node.js built-in test runner over `tests/`. The tests load the same source files that ship to the browser and keep browser input and output outside the tests.

| Test file | Checks |
| --- | --- |
| `tests/build.test.mjs` | Every image, font, music track, and sound effect is embedded byte for byte, with the configured mix levels |
| `tests/game.test.mjs` | Coins, Aura, and ranks; Glasswater, Pip, and feather rules; leaderboard ranking; book page turns; the summit bell and reunion music cues; and two complete journeys |
| `tests/audio-controls.test.mjs` | The speaker button, the **M** shortcut, and the **Begin** screen when the browser blocks autoplay |

## Continuous integration and deployment

The workflow in `.github/workflows/ci.yml` runs on every push to `main`, on every pull request, and on demand from the Actions tab.

| Job | Runs | Steps |
| --- | --- | --- |
| Test and build | Every run | `npm ci`, `npm test`, `npm run build` on Node.js 26 |
| Deploy to GitHub Pages | `main` only, after Test and build succeeds | Publishes `dist/` to GitHub Pages |

Jobs can read the repository and nothing else. Only the deploy job receives `pages: write` and `id-token: write`, which GitHub Pages requires. Actions are pinned to full commit SHAs, and the checkout does not keep Git credentials.

### Publish to GitHub Pages

1. In the repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
2. Push to `main`, or open **Actions → CI → Run workflow** on `main`.
3. When the deploy job finishes, its summary links to the site at `https://rhonelachner.github.io/lit-path-game/`.

GitHub Pages is free for public repositories. A private repository needs a paid GitHub plan, and its Pages site is still public on the internet.

Git ignores the generated `dist/` folder. To host the game anywhere else, run `npm run build` and publish the contents of `dist/`. To share an offline copy, send the generated HTML file.

## Music and sound

Select the speaker in the upper right or press **M** to mute or unmute the entire game. The mix is set to 40% music and 80% effects.

| Music file in `assets/music/` | Playback |
| --- | --- |
| `intro.flac` | Plays once with the opening film |
| `the-hollow.flac` | Loops during Chapter One |
| `shrine-of-winds.flac` | Loops through Chapter Two, softens under the summit bell, returns for the reunion, then fades as the foxes leave |
| `ending.flac` | Fades in as the foxes enter the den and loops through the credits and results |

To change the soundtrack permanently, replace the appropriate file or update its path in `src/audio/soundtrack.json`, then rebuild. The game accepts FLAC, MP3, and WAV music. Keep the opening track aligned with the film. The individual effects are WAV files in `assets/effects/`.

To adjust the mix for a future release, edit the music and effects levels in the same configuration file and rebuild.

## Fonts

Cormorant Garamond and Lora are included with their SIL Open Font License notices in [assets/fonts](assets/fonts/).
