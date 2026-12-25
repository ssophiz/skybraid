# Skybraid

[Play Skybraid](https://ssophiz.github.io/skybraid/) · [How it was built](TOOLING.md) · [The touch bug](AI_SHOWCASE.md)

Two strangers share one keyboard or touchscreen. Each flies one plane. Can you keep a streak going through 20 pairs of rings in 30 seconds?

[![Skybraid, two pilots sharing one run](cover.png)](https://ssophiz.github.io/skybraid/)

[Download the offline game](https://raw.githubusercontent.com/ssophiz/skybraid/main/Skybraid.html) and save it as Skybraid.html.

## Your first flight

1. Choose **Fly together** or press **Enter**. Blue takes **A**, orange takes **L**. On a multitouch screen, take one side each.
2. Hold together for half a second. The two pads light up as each pilot joins. Keep your fingers in place through the countdown.
3. Follow the rings from the right. **Hold** to spread apart and **let go** to tuck toward the center. Call out the first time your instructions differ.
4. On the result screen, press **R** to watch the run or **Enter** to try again. A replay never adds a score.

**Space** starts solo practice from home. You fly blue with **A** or touch while orange flies automatically. **P** pauses or resumes, **Esc** resets, **M** reduces motion, **F** requests fullscreen and **/** opens the guide from home.

## Chase the daily record

Each ring is worth 100. Hit both for another 50 plus 10 per consecutive pair, up to a five-pair bonus. Center both planes for 50 more. For a 100-point flash, switch each required control once in the gold zone and keep the other controls steady. A perfect duo run earns **8,900**.

Solo awards 200 for a blue ring and scores flashes only on blue changes. Its maximum depends on the course. Each mode has its own top five. Ties favor the longest streak, then more linked pairs, then the earlier finish.

## Set up a booth

- Open **Skybraid.html** locally for offline play. It includes the code, fonts and notices. Use a modern browser with JavaScript and Canvas 2D.
- Keep one play window. Press **B** to see scores or **O** from home to open a spectator window. Allow the pop-up, move it to a second screen and return focus to the game.
- Results return home after 15 seconds. Pairing, pause and the in-game board time out after 25 seconds. Instructions time out after 35 seconds. The spectator window stays open.
- The local date sets the course and the daily board. Scores use anonymous flight numbers. If storage is blocked, keep the play window open to retain scores. A run crossing midnight cannot rank on the new course.
- Before opening the booth, try both controls together, switch the first hand to join, check the spectator screen and verify that the next pair starts at zero.

## Build and verify

The repository includes the compiled browser engine. Run these commands at the project root with Python 3 and Node.js 24. They require no package downloads.

```powershell
python make.py Skybraid.html
node --test flight.test.cjs session.test.cjs
node check/compare.cjs check/JVM-trace.csv
```

To rebuild Kotlin on Windows, point the first line at IntelliJ IDEA Community 2025.2.6.6 with its bundled Kotlin 2.1.21. The build script compiles both targets and compares their scoring traces. Repackage the HTML after compilation.

```powershell
$idea = 'C:\path\to\ideaIC'
$env:JAVA_HOME = Join-Path $idea 'jbr'
.\build.ps1 -KotlinHome (Join-Path $idea 'plugins\Kotlin\kotlinc')
python make.py Skybraid.html
node --test flight.test.cjs session.test.cjs
```

For optional input and spectator checks, make `jsdom@26.1.0` and `@napi-rs/canvas@1.2.1` available to Node, then run `node check/dom.cjs`. The tests simulate both orders of touch input and check that the same pads work through takeoff.

## License

Original Skybraid code is licensed under [Apache 2.0](LICENSE). Barlow, Barlow Condensed and JetBrains Mono use the SIL Open Font License. The Kotlin runtime carries its own notices. Keep the [third-party licenses and notices](notices/) with copies of the game.
