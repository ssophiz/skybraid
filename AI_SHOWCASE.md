# Two thumbs, two different bugs

[Play Skybraid](https://ssophiz.github.io/skybraid/)

I wanted strangers at an event to set a record on one device. That made the first half-second important. Both players must hold their controls together to launch. One player can take a moment to find their side without losing time on the course.

## When the checks passed and takeoff failed

Codex helped turn that idea into a Kotlin test. Hold both controls for 59 simulation ticks, release one, and hold both for another 59. The game should still be waiting. One more tick should start the countdown. That test passed.

The first simulated touch test also passed. It pressed the pictures of the planes. What if players put their thumbs where the actual flight controls appear?

Codex tried both orders on the packaged HTML. The left thumb hit **Back**. When the right thumb arrived first, it hit **Solo** instead. Two players could follow the same instructions and land in different modes.

The fix moved both menu actions to the top and kept the flight pads in the same spots from pairing through play. [The regression test](check/dom.cjs) now tries both orders, holds through takeoff, releases one side and cancels the other. It also checks that an unrelated keyboard shortcut cannot break a pilot's hold.

## What if a thumb slips halfway through?

Try this on the [playable version](https://ssophiz.github.io/skybraid/). Press Enter, then hold A. Tap L for less than half a second and let it go. Orange should lose its READY label, blue should stay ready, and the bar should empty. Hold L again. Both players get the full half-second to launch.

There are two ways a thumb can leave. A player can lift it, or the device can cancel a touch. Codex helped extend the test to cancel the second touch halfway through pairing. The tempting shortcut was to check that the team eventually took off. That would also pass if the game had quietly remembered the first quarter-second.

| Moment | What the test checks |
| --- | --- |
| One pilot waits for 250 ms | The bar stays empty. |
| Both hold for 250 ms | The bar reaches half. |
| The second touch is cancelled | Progress returns to zero. |
| The returning pilot holds for another 250 ms | Half full again. Takeoff must wait. |
| Both finish the hold and the countdown | Both planes respond. Releasing the first pilot moves only that plane. |

The new [test in the packaged game](check/dom.cjs) tries nine positions per pad, paired at matching offsets. It switches which thumb arrives first and repeats at three simulated canvas widths. The canvas starts 73 pixels from the left and 37 from the top so that confusing page coordinates with game coordinates can move a press off target.

**All 54 combinations passed.** To reproduce the check, follow the [optional input test instructions](README.md#build-and-verify) and run `node check/dom.cjs`. The last line reports the number of launches.

This is a synthetic test. A real booth still has a question the script cannot answer. When the first pair of rings asks the pilots to do different things, can two strangers work it out without a staff member pointing to the controls? At a booth I would give pairs one uncoached round, note where they first need help and switch which side joins first on the next round. No names or touch histories are needed.

## Checking the tools, too

IntelliJ IDEA Community formatted the Kotlin flight core. Its general command-line inspection missed a deliberately unused variable in a temporary file. The bundled Kotlin K2 compiler caught it with extra warnings enabled. The build now treats those warnings as errors for both Kotlin targets.

Codex helped compare the JVM and browser builds on 64 courses in two modes. All 2,560 gate decisions matched. That gave confidence in the scoring rules. Moving the simulated thumbs a few hundred pixels revealed a different question worth asking at a booth. Where do people actually put their hands?

[Development notes and test results](TOOLING.md)
