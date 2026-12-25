package skybraid
// Offline JVM oracle. One row per course and deterministic input schedule.
fun main() {
    for (seed in 400..463) {
        for (solo in listOf(false, true)) {
            start(seed, solo)
            val events = mutableListOf<String>()
            if (!solo) {
                repeat(59) { check(!checkIn(3)) }
                check(!checkIn(1))
                repeat(59) { check(!checkIn(3)) }
                check(checkIn(3))
            }
            for (i in 0 until duration()) {
                val held = ((i / (21 + seed % 139)) and 1) or (((i / (23 + seed % 137)) and 1) shl 1)
                val before = count()
                val score = tick(held)
                if (count() != before) {
                    events.add("${elapsed()}-${target(before)}-${result(before)}-$score")
                }
            }
            println("$seed,${if (solo) 1 else 0},${points()},${longest()},${events.joinToString(".")}")
        }
    }
}
