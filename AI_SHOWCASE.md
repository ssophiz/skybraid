# Two thumbs, two different bugs

[Play Skybraid](https://ssophiz.github.io/skybraid/)

I wanted strangers at an event to set a record on one device. That made the first half-second important. Both players must hold their controls together to launch. One player can take a moment to find their side without losing time on the course.

## When the checks passed and takeoff failed

Codex helped turn that idea into a Kotlin test. Hold both controls for 59 simulation ticks, release one, and hold both for another 59. The game should still be waiting. One more tick should start the countdown. That test passed.

The first simulated touch test also passed. It pressed the pictures of the planes. What if players put their thumbs where the actual flight controls appear?

Codex tried both orders on the packaged HTML. The left thumb hit **Back**. When the right thumb arrived first, it hit **Solo** instead. Two players could follow the same instructions and land in different modes.

The fix moved both menu actions to the top and kept the flight pads in the same spots from pairing through play. [The regression test](check/dom.cjs) now tries both orders, holds through takeoff, releases one side and cancels the other. It also checks that an unrelated keyboard shortcut cannot break a pilot's hold.

## Checking the tools, too

IntelliJ IDEA Community formatted the Kotlin flight core. Its general command-line inspection missed a deliberately unused variable in a temporary file. The bundled Kotlin K2 compiler caught it with extra warnings enabled. The build now treats those warnings as errors for both Kotlin targets.

Codex helped compare the JVM and browser builds on 64 courses in two modes. All 2,560 gate decisions matched. That gave confidence in the scoring rules. Moving the simulated thumbs a few hundred pixels revealed a different question worth asking at a booth. Where do people actually put their hands?

[Development notes and test results](TOOLING.md)
