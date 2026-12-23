# Wanderer: handover (stopped early)
**In one sentence:** the "go everywhere" player, stopped at the winding down after about 3 minutes of game time on day 1, so the exploring this was for has hardly begun.

**How far, measured:** about 175 seconds of play, day 1 from 7:00 to 13:42, one game, one seed. Seen: the home hollow, the plant and spring, the way north, the north cliff eastward to about cell 336,102. **Not reached:** any cave, what lies below, dark with or without a light plant, digging, night, any ruin, the ways out, other lands, a second seed. Not one of the 40 days was finished. Nearly all the time went into waiting for a browser on the busy machine.

**What is here**
- `diary.md`, `curve.md`: what was seen; best and worst, few because little was played.
- `saves/`: `day1-start`, `day1-north-of-home`, `day1-storm-far-east` (.json, the localStorage keys and their contents).
- `tools/ses.cjs`: keeps one browser open and plays what `tools/send.sh` hands it (walk to a cell, follow a cliff, click, picture). `tools/sheet.py`: puts pictures on one sheet.
- `../../../pictures/one-plant/wanderer-day1.jpg`: six moments.

**What works:** the method was used for two sessions with real keys and mouse. **Never tested:** the tools in this folder as they are now. The last change (coarser time steps, fewer drawn frames) and the new paths only passed a syntax check.

**Install:** nothing for the game, no patch. To play on, from this folder, with Playwright installed:
`node tools/ses.cjs day1-storm-far-east next - 960 540` and in a second shell `echo "a.log(await a.follow('s','d','a',4,'h'))" | bash tools/send.sh`
(`PLAYWRIGHT=` path of the module, `GAME=` path of the game if elsewhere. It closes itself after 9 minutes, or 75 seconds without a command.)

**Next three steps**
1. Load `day1-storm-far-east`, look at the dark patches just south of the player: hole or shadow? The storm hid it.
2. Go through the gap in the north cliff near cell 218,60, then follow the whole cliff round once.
3. Then the real task: down every hole with and without a light plant, 40 days, second seed.

**Traps**
- E at the start sleeps; it is not "go into the cave".
- Esc on an open Settings page goes back one page; count the presses.
- The camera only moves when the picture is drawn. Skip all drawing while stepping and the player walks out of the picture; draw some frames, and about ten at the end. This is the tool's doing, not a bug of the game.
- `Game.save()` is called to read the position; it writes to the save each time.
