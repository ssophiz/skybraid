# Building and checking Skybraid

[Play Skybraid](https://ssophiz.github.io/skybraid/) · [Build instructions](README.md#build-and-verify) · [Touch regression](AI_SHOWCASE.md)

## How the flight works

[FlightPlan.kt](src/FlightPlan.kt) generates a course from the local date. The first four gates introduce every combination of the two controls. Later gates shuffle the combinations and shorten the time between decisions.

Kotlin advances two damped springs at 120 ticks per second. It handles the shared launch, timing, position and scoring. JavaScript handles input, Canvas graphics, replay and the scoreboard. A replay feeds the recorded input changes back into the engine. Only a live finish can register a score.

## JetBrains workflow

An early prototype used Android Studio's Kotlin distribution. The shared launch and verification work used IntelliJ IDEA Community 2025.2.6.6 on Windows, build IC-252.28539.187. The IDE's [command-line formatter](https://www.jetbrains.com/help/idea/command-line-formatter.html) processed the flight core. Its bundled Kotlin K2 compiler, 2.1.21-release-317, built the JavaScript engine and JVM replay program.

The general headless inspection missed an unused variable in a temporary test file. The K2 check caught it. [build.ps1](build.ps1) uses `-Wextra -Werror` for each target. Both compiled cleanly with the temporary file excluded.

## Test results

| Scope | Observed result |
| --- | --- |
| Engine and session | 13 tests passed, including 1,024 course seeds and 200 simulated visits in sequence |
| JVM and Kotlin/JS | 128 runs matched on 2,560 gate timings, targets, result flags and point gains, plus final score and longest streak |
| Packaged controls | Either pad could join first. Both stayed active through launch. Releasing one left the other active. Canceling the second cleared it. |
| Session recovery | Focus loss, repeated pause during resume, replay, reset and date rollover passed |
| Spectator board | Two simulated windows showed the same 2,550 points with storage enabled and again with storage blocked |

Codex assisted with implementation, graphics and the automated checks. The input tests use synthetic events. Before live use, test the booth's keyboard, multitouch surface and monitor arrangement under sustained play.

## SHA-256

- [IntelliJ distribution](https://download.jetbrains.com/idea/ideaIC-2025.2.6.6.win.zip.sha256) `16177dfad243890af63efc23fb322ed0504082616aef14198e710b01f32a255c`
- FlightPlan.kt before IDE formatting `b1179e306d9f82db604d037b98cbfb4d4dce1553281411d3f5822bd9e02afae1`
- FlightPlan.kt after IDE formatting `a562a2fa36dd53bb9862733d0935a6f8c25fc3b71d79a74b7dec707f4672feab`
- Tested offline HTML `9a2f23f9a33cf39cd725a0cdcba893446878ad63027f2564328a4193764b37c7`
