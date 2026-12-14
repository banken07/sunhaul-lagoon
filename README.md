# Abysshaul — lightless-night fishing: tension fights, creel log, market shop, 39 species, five hunting grounds

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/banken07/sunhaul-lagoon/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/banken07/sunhaul-lagoon/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entry for [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) on make.fun.

A lightless-night fishing game. You fish from the Abysshaul market pier
under a smoking cone at last light — aim, charge the cast, read the bite,
hit the perfect-hook window, then fight the fish on line tension: hold to
reel, ease off when it runs, and never let the line sit in the red. Every
fish has a temperament (runner, jumper, diver); every catch sells at the
market on the spot and lands in the day's creel log, so the frame always
shows what the day was worth. A daily demand species pays double.

- **5 waters** — Abysshaul Pier, Coral Shelf, Mangrove Channel, The Drop,
  Volcano Vent, each with its own seabed, species and legend
- **39 species**, Common to Legendary, log-weighted sizes, parametric
  painted fish (bills, sails, whiskers, glow-lines and all)
- **Tension fights** with burst runs, leaps, fish stamina and line snaps
- **Market economy** — daily prices, contracts, rods, reels, baits
- **Species journal**, feats, weather (glass calm to noon squall to the
  rare golden calm), day cycle 06:00–19:00, local save
- Synthesised WebAudio soundscape, no audio files, no network, no build step

## Play

Serve `game/` with any static server and open `index.html` in a desktop
browser:

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080
```

Controls: **A/D or mouse** aim · **hold SPACE / mouse** charge cast,
release to throw · **SPACE** on the BITE! flash to hook · **hold** to reel,
release when tension runs red · **S** shop · **M** map · **J** journal ·
**B** bait · **H** help · **N** sound.

## Hand in

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the kit's `buildDossier`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Original idea, art, names and sounds.
