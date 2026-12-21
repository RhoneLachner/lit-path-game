# The Lit Path

*A journey in discipline.*

A game by Rhone Lachner · v132

**[Play in your browser →](https://rhonelachner.github.io/lit-path-game/)** on a computer, tablet, or phone. No download, no account.

> **The Lit Path is a game about the distance between the decisions we intend to make and the decisions we actually make under pressure.**

## The story

While his mother sleeps, a fox cub follows a fly out of the den and loses his way. You find him beneath an old oak, calling for her. Carry your lantern through The Hollow and up through the Shrine of Winds, keep him in your light, and ring the summit bell to call his mother home.

## The philosophy

The Lit Path makes players feel the psychological pressures of trading before they realize they're experiencing them.

The temptation to catch another coin. The discomfort of watching Cinder disappear ahead. The desire to recover something you've lost. The temptation to abandon everything you've practiced for one enormous reward.

Those experiences are the lesson.

The coins measure what happened. Aura measures how you conducted yourself. The cub gives you a reason to care. And the journey gives you an opportunity to discover something about yourself.

## What it teaches

**Skill: Discipline.** Follow your own plan, even when breaking it feels tempting.

The title screen names the skill, and every station tests it in a new form: wait for the signal, stop when you said you would, keep your limit, let a loss go, and hold on to what you've built when one enormous reward appears.

## How to play

A one-screen guide explains everything before the first step: watch the meters at the top, read the prompt at the bottom, and choose an action. Tick, your frog guide, offers a hint whenever you ask. The game uses plain words throughout and assumes no knowledge of trading.

| Meter | What it tells you |
| --- | --- |
| **Coins** | What happened. Luck can move them. |
| **Aura** | How you conducted yourself. Only your choices move it, from Restless through Unbothered, Fairly Lit, and Locked In to At Max. |
| **Cub's trust** | Earned with the coins that light the cub's way. |

### The journey

| Station | What you do | What tempts you |
| --- | --- | --- |
| **Chapter One · The Hollow** | | |
| The Hollow | Wait for the lantern to turn gold, then walk on to collect a coin | Setting out while it's still blue, or sprinting past the coin |
| The Old Oak | Find the cub and earn his trust | |
| The forest path | Sprint toward Glasswater while keeping the cub inside your light | Running so far ahead that he's left in the dark |
| Wick's lantern | Light Wick's lamp with three sparks. The fourth belongs to the next traveler. | Taking the fourth spark for an extra coin |
| Glasswater | Cross by the bridge for one sure coin, or jump the stepping stones after deciding how many river coins will be enough | A streak that makes the next jump feel safe, a missed coin you want back, one more coin past your limit |
| **Chapter Two · Shrine of Winds** | | |
| The gate | Wait for both lanterns to turn gold | Cinder, a traveler in blue who is out to set a record, walks ahead on one |
| Pip's trial | Watch seven flashes and tap the lanterns in the same order | Hurrying, and the urge to win back what a miss cost you |
| Coinax | Keep walking and collect the coins along the ridge | Coinax's shortcut: risk every coin on a feather for a chance at 50 |
| The summit | Climb the last steps together and ring the bell | |

The stations build on each other. Single lanterns become pairs, a coin becomes a river of them, and the final choice puts everything you've earned on the line. Aura also changes how the game plays: higher Aura gives you more sprint between rests, so discipline makes the journey itself easier.

## Rewards the behavior, not luck

- **Your rank comes from Aura.** In the game's words: *your choices set your rank, and coins never change it.*
- **A lucky break still counts as a break.** Picking a feather costs Aura even when it wins. A sound jump that misses a river coin costs no Aura.
- **The leaderboard ranks habits kept.** Runs are grouped by final Aura, with the five fastest shown at each level. Coins are displayed but never used to sort.

## The recap

When the bell rings, the journey turns into reflection.

- **Decision review.** Pick the choice you'd repeat with the same information *before* you see the results, then reveal what each choice earned.
- **Your Aura.** Every station, marked as kept or broken.
- **Cinder's Aura.** Compare your path with the traveler who hurried ahead.
- **Lessons from your journey.** A small book pairs each thing Tick said with a real trading moment and names the habit behind it: precommitment, loss chasing, outcome bias, fear of missing out, risk limits, and more.
- **One closing question.** *When was it hardest to follow your plan?*

Add your initials to the leaderboard, replay the ending, or save a results card to share.

## Built for everyone

- **Desktop and mobile.** Separate layouts for portrait and landscape screens, with large touch targets on phones. Play with a mouse, touch, or keyboard.
- **Learn it in under a minute.** A one-screen guide, plain words, and hints on request. Trading comes up only in the reflection screens, never as something you need to know to play.
- **Educational only.** Coins exist only in the game. There is no real money, no trade signals, and no promised outcomes.
- **Private by design.** No account and no tracking. The game makes no network requests, and scores stay in your browser.
- **Accessible.** Screen-reader descriptions and live updates, keyboard controls, and support for reduced-motion settings.

## Sound and music

The soundtrack is an original recorded score, not AI-generated music. It has four pieces:

- an opening theme timed to the prologue film
- a theme for The Hollow
- a theme for the Shrine of Winds, which softens under the summit bell and returns for the reunion
- an ending that follows the foxes into their den and through the credits

Twenty-three sound effects cue wins, misses, and warnings: coins gained and lost, Aura rising and falling, a warning when the cub falls behind, and the summit bell. Mute everything at any time with the speaker icon or the **M** key.

## Under the hood

- **No frameworks.** Plain JavaScript with no runtime dependencies, a canvas renderer, and a Web Audio mixer.
- **One file.** The game builds into a single self-contained HTML file with all art, fonts, and music embedded, so it runs the same online or offline.
- **Tested.** 19 automated tests, including two complete simulated journeys, check scoring, Aura, the leaderboard, the music cues, and that every asset is embedded.
- **Deployed automatically.** Every change is tested and built automatically, and updates to `main` are published to the live site.

Build, test, and deployment instructions are in [DEVELOPMENT.md](DEVELOPMENT.md).

## Credits

A game by Rhone Lachner. Cormorant Garamond and Lora fonts are used under the SIL Open Font License; see [assets/fonts](assets/fonts/).
