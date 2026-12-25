# Skybraid

[Play Skybraid](https://ssophiz.github.io/skybraid/) · Event Mini Game

I wanted two people who just met in line to set a record together on one device. In Skybraid, their first challenge comes before the clock starts. Both pilots have to hold their controls together for half a second.

Blue takes **A** and orange takes **L**, or each takes one side of a touchscreen. Holding spreads the planes apart. Releasing brings them toward the middle. The first two gates ask both pilots to do the same thing. Then one needs to hold while the other lets go. Over 30 seconds, 20 pairs of rings test how well the team can coordinate as the pace picks up.

## Keeping the line moving

A miss breaks the streak and both pilots keep flying. A team can replay the run or try again. After 15 seconds on the results screen, the game resets for the next pair. Solo visitors can practice with an automated partner.

Everyone gets the same daily course. A second window can show the top five scores in each mode under anonymous flight numbers. The game fits in one offline HTML file, and the board works in memory if browser storage is blocked.

## How it was built

Codex assisted with the Kotlin simulation, original Canvas artwork and testing. IntelliJ IDEA Community formatted the flight core. Its bundled Kotlin compiler built the browser engine and a JVM program that checked the same inputs across 2,560 gates.

Simulating two thumbs exposed a menu button where players needed to hold for takeoff. The controls now stay in place through launch. Tests cover either pilot joining first, 200 consecutive simulated visits and replay without double scoring. A live booth trial is still ahead.

[Build and test results](TOOLING.md) · [How the touch issue was caught](AI_SHOWCASE.md)
