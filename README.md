# curious-shopkeepers-spot-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/wingxxh11/curious-shopkeepers-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/wingxxh11/curious-shopkeepers-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**The Curious Shopkeepers** — a spot-the-difference campaign through
seven densely stocked storybook shops with 70 differences in rising
difficulty: Mabel the owl's potion pantry, Paco the pelican's harbor
bakery, Rocco the raccoon's clock attic, Fern the frog's mushroom
post office, Sahara the camel's caravan stall, Pip the penguin's toy
workshop, and Ember the salamander's volcano tea house. Each shop is
painted in patterned wallpaper, garlands and shelf after shelf of
small goods around one big central keeper; the twin pictures fill
the frame side by side, found differences ring gold with a check
badge on both panels, and a huge LEFT counter shows how many remain.

Every find tells its story in the toast bar. Combo scoring, three
pulsing hints, an eight-second miss penalty, par times, star
ratings, campaign progress dots, a 1.9× magnifier lens (hold M),
blink-compare (hold B to flip the changed panel back to the
original), WebAudio chimes, and full keyboard play (arrows + Enter
reticle, Tab switches panel, H hint, 1–7 shops, R restart).

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Static files only, no network requests, no build step.
Source is split one job per file under `game/src/`: paint kit,
shelf props, shopkeepers, scenes, audio, engine, boot.
