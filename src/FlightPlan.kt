package skybraid

import kotlin.math.abs

// Pilots have to overlap holds for half a second before a shared takeoff.
private const val LOCK_TICKS = 60
private var lock = 0
fun checkIn(held: Int): Boolean {
    lock = if (held and 3 == 3) minOf(LOCK_TICKS, lock + 1) else 0
    return lock == LOCK_TICKS
}

fun together(): Double = lock.toDouble() / LOCK_TICKS

// 120 ticks a second. The same flight model runs live and in replays.
private const val LENGTH = 3600
private const val COUNT = 20
private val due = IntArray(COUNT)
private val gates = IntArray(COUNT)
private val results = IntArray(COUNT)
private val pos = doubleArrayOf(0.0, 0.0)
private val vel = doubleArrayOf(0.0, 0.0)
private var clock = 0
private var passed = 0
private var total = 0
private var pairs = 0
private var chain = 0
private var high = 0
private var ai = false
private var rng = 7
private var clean = 0
private var snaps = 0
private var previous = 0
private val movedAt = intArrayOf(0, 0)
private val changes = intArrayOf(0, 0)
private fun roll(n: Int): Int {
    rng = (rng * 1664525 + 1013904223)
    return (rng ushr 10) % n
}

fun start(day: Int, solo: Boolean) {
    lock = 0
    ai = solo
    clock = 0
    total = 0
    pairs = 0
    passed = 0
    chain = 0
    high = 0
    clean = 0
    previous = 0
    snaps = 0
    movedAt.fill(0)
    changes.fill(0)
    rng = day xor 144711
    pos.fill(0.0)
    vel.fill(0.0)
    results.fill(-1)
    // Guide both hands together, then alternate mixed and paired signals.
    val cues = intArrayOf(3, 0, 1, 2)
    var t = 252
    for (i in 0 until COUNT) {
        if (i > 0) t += when (i) {
            in 1..6 -> 204
            in 7..13 -> 169
            else -> 142
        }
        due[i] = t
        if (i > 0 && i % 4 == 0) {
            for (j in 3 downTo 1) {
                val k = roll(j + 1)
                val previous = cues[j]
                cues[j] = cues[k]
                cues[k] = previous
            }
            if (cues[0] == gates[i - 1]) {
                val swap = cues[0]
                cues[0] = cues[1]
                cues[1] = swap
            }
        }
        gates[i] = cues[i % 4]
    }
}

fun tick(held: Int): Int {
    if (clock >= LENGTH) return 0
    clock++
    for (p in 0..1) {
        val key = 1 shl p
        val active = if (p == 1 && ai && passed < COUNT) gates[passed] else held
        if ((previous xor held) and key != 0) {
            movedAt[p] = clock
            changes[p]++
        }
        val target = if (active and key != 0) 1.0 else 0.0
        // Semi-implicit damped spring, fixed timestep. Never use wall time for physics.
        vel[p] += (360.0 * (target - pos[p]) - 34.0 * vel[p]) / 120.0
        pos[p] += vel[p] / 120.0
    }
    previous = held
    if (passed >= COUNT || clock != due[passed]) return 0
    var bits = 0
    var perfect = true
    var gain = 0
    val changed = gates[passed] xor (if (passed == 0) 0 else gates[passed - 1])
    var snap = (changed and (if (ai) 1 else 3)) != 0
    for (p in 0..1) {
        val key = 1 shl p
        val goal = if (gates[passed] and key != 0) 1.0 else 0.0
        val error = abs(goal - pos[p])
        if (error <= .255) {
            bits = bits or key
            if (!ai || p == 0) gain += if (ai) 200 else 100
        }
        if (error > .075) perfect = false
        if (p == 0 || !ai) {
            // Only deliberate transitions in the last half-second earn the flash.
            if (changed and key == 0) {
                if (changes[p] > 0) snap = false
            } else if (changes[p] != 1 || clock - movedAt[p] !in 20..60) snap = false
        }
    }
    if (bits == 3) {
        pairs++
        chain++
        if (chain > high) high = chain
        gain += 50 + 10 * minOf(5, chain)
        if (perfect) {
            gain += 50
            clean++
            bits = bits or 4
        }
        if (snap) {
            gain += 100
            snaps++
            bits = bits or 8
        }
    } else {
        chain = 0
    }
    changes.fill(0)
    results[passed] = bits
    passed++
    total += gain
    return gain
}

fun position(p: Int): Double = pos[p]
fun velocity(p: Int): Double = vel[p]
fun elapsed(): Int = clock
fun count(): Int = passed
fun points(): Int = total
fun streak(): Int = chain
fun longest(): Int = high
fun linked(): Int = pairs
fun perfect(): Int = clean
fun flashes(): Int = snaps
fun result(i: Int): Int = results[i]
fun target(i: Int): Int = gates[i]
fun timeAt(i: Int): Int = due[i]
fun duration(): Int = LENGTH
fun size(): Int = COUNT
