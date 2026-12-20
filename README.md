# fold-and-glide-flight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/Siriusbounty/fold-and-glide-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/Siriusbounty/fold-and-glide-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**FOLD & GLIDE** — a paper plane that refolds itself mid-flight over a dusk
rooftop canyon. One sheet, three aircraft: press **1** for the **DART** (fast,
sinks hard, stiff turn), **2** for the **GLIDER** (slow, floats far, wide
turn), **3** for the **STUNT** (knife-edge turns that bleed height). The
silhouette morphs as it refolds, and the physics change with it — cruise
speed, sink rate, turn authority and climb all belong to the fold you wear.

Every target ring asks for a fold: a low **DIVE GATE** wants the DART, a high
**LONG REACH** wants the GLIDER, an offset **SLOT** wants the STUNT. Thread a
ring in its own fold to grow the combo; miss or wear the wrong fold and the
combo resets. Thermals over sun-warmed roofs lift a GLIDER best. Rooftops tear
the paper, the street ends the flight — slow and level is a soft landing,
anything else is paper down.

## Controls

- **← → / A D** bank · **↑ ↓ / W S** pitch (height trades for speed)
- **1 / 2 / 3** refold mid-air · **click / tap** next fold · **hold mouse** climb
- **Space** launch / fold again · **M** mute

HUD shows altitude, speed, heading, score, combo, paper integrity, the next
ring's demand, and the active fold huge at the bottom of the frame.

## Run it

```sh
# play: open game/index.html in a desktop browser, or serve the folder
python3 -m http.server 8080 --directory game
# hand-in program (Node 22): copies game/ + screenshots/ and writes dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Static files only, no network requests, no libraries — canvas, WebAudio
paper sounds, and seeded rooftops, all in `game/src/` split by job
(config, world, physics, render, hud, input, audio).

---

<sub>Entered on [make.fun](https://make.fun/?ref=dn3tcxxh&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
