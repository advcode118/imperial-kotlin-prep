import type { CompilerMessage, SourceFile } from './kotlin'

export const PLAYGROUND_FILE = 'Main.kt'

export const PLAYGROUND_STARTER = `// Edit this Kotlin program and press Run (or Ctrl/Cmd+Enter).
// Use the Presets menu to load examples, or supply stdin and arguments below.
fun main() {
    val language = "Kotlin"
    println("Hello, $language!")
}
`

export interface PlaygroundPreset {
  id: string
  title: string
  code: string
  stdin?: string
  args?: string
}

export const PLAYGROUND_PRESETS: PlaygroundPreset[] = [
  {
    id: 'basics',
    title: 'Basics: val/var, templates, functions, if/when',
    code: `fun grade(mark: Int): String = when {
    mark >= 70 -> "First"
    mark >= 60 -> "Upper Second"
    mark >= 50 -> "Lower Second"
    mark >= 40 -> "Third"
    else -> "Fail"
}

fun main() {
    val module = "COMP40009"
    var attempts = 1
    attempts += 1

    val score = 74
    val status = if (score >= 40) "passed" else "failed"

    println("$module: $status with $score (\${grade(score)}) after $attempts attempts")
}
`,
  },
  {
    id: 'classes',
    title: 'Classes & data classes: copy, equality, destructuring',
    code: `data class Point(val x: Int, val y: Int) {
    fun moved(dx: Int, dy: Int): Point = copy(x = x + dx, y = y + dy)
}

fun main() {
    val a = Point(2, 3)
    val b = Point(2, 3)
    val c = a.moved(dx = 4, dy = -1)

    println("a = $a")
    println("a == b: \${a == b}")
    println("a == c: \${a == c}")

    val (x, y) = c
    println("destructured c -> x=$x, y=$y")
}
`,
  },
  {
    id: 'enums-sealed',
    title: 'Enums & sealed classes with exhaustive when',
    code: `enum class Priority { LOW, MEDIUM, HIGH }

sealed class Outcome {
    data class Ok(val value: Int) : Outcome()
    data class Err(val reason: String) : Outcome()
    data object Pending : Outcome()
}

fun describe(outcome: Outcome): String = when (outcome) {
    is Outcome.Ok -> "value = \${outcome.value}"
    is Outcome.Err -> "error: \${outcome.reason}"
    Outcome.Pending -> "still running"
}

fun main() {
    val priority = Priority.HIGH
    val label = when (priority) {
        Priority.LOW -> "whenever"
        Priority.MEDIUM -> "soon"
        Priority.HIGH -> "now"
    }
    println("Priority $priority -> $label")

    val outcomes = listOf(Outcome.Ok(42), Outcome.Err("timeout"), Outcome.Pending)
    for (o in outcomes) {
        println(describe(o))
    }
}
`,
  },
  {
    id: 'collections',
    title: 'Collections: map, filter, fold, groupBy, associate, ranges',
    code: `fun main() {
    val nums = (1..10).toList()
    val evens = nums.filter { it % 2 == 0 }
    val squares = evens.map { it * it }
    val total = squares.fold(0) { acc, n -> acc + n }

    println("evens: $evens")
    println("squares: $squares (sum = $total)")

    val words = listOf("apple", "ant", "banana", "berry", "cherry")
    val byFirst = words.groupBy { it.first() }
    val lengths = words.associateWith { it.length }
    println("byFirst: $byFirst")
    println("lengths: $lengths")

    val readOnly: List<String> = listOf("a", "b")
    val mutable: MutableList<String> = mutableListOf("a", "b")
    mutable.add("c")
    println("readOnly=$readOnly, mutable=$mutable")
}
`,
  },
  {
    id: 'nullability',
    title: 'Nullability: ?., ?:, let, !!',
    code: `fun firstWordLength(line: String?): Int =
    line?.trim()?.split(' ')?.firstOrNull()?.length ?: 0

fun main() {
    val present: String? = "  hello world  "
    val missing: String? = null

    println("present length: \${firstWordLength(present)}")
    println("missing length: \${firstWordLength(missing)}")

    present?.let { println("trimmed: '\${it.trim()}'") }
    missing?.let { println("this will not print") }

    // Use !! only when you know for certain a value is non-null.
    val confirmed: String = present!!
    println("confirmed uppercase: \${confirmed.trim().uppercase()}")
}
`,
  },
  {
    id: 'noughts-and-crosses',
    title: '2D board: 3×3 noughts-and-crosses grid',
    code: `class Grid(private val size: Int = 3) {
    private val cells: List<MutableList<Char>> =
        List(size) { MutableList(size) { '.' } }

    fun inBounds(row: Int, col: Int): Boolean =
        row in 0 until size && col in 0 until size

    fun place(row: Int, col: Int, mark: Char): Boolean {
        if (!inBounds(row, col) || cells[row][col] != '.') return false
        cells[row][col] = mark
        return true
    }

    fun render(): String = buildString {
        appendLine("  0 1 2")
        for (r in 0 until size) {
            append("$r ")
            appendLine(cells[r].joinToString(" "))
        }
    }
}

fun main() {
    val grid = Grid()
    println("place (1, 1) X -> \${grid.place(1, 1, 'X')}")
    println("place (0, 2) O -> \${grid.place(0, 2, 'O')}")
    println("place (1, 1) O -> \${grid.place(1, 1, 'O')} (occupied)")
    println("place (3, 0) X -> \${grid.place(3, 0, 'X')} (out of bounds)")
    print(grid.render())
}
`,
  },
  {
    id: 'input',
    title: 'Reading input: stdin (readln) & program arguments',
    stdin: 'Ada Lovelace\n3\nfirst line\nsecond line',
    args: '--verbose demo',
    code: `fun main(args: Array<String>) {
    println("Args (\${args.size}): \${args.joinToString(", ")}")

    val name = readln()
    val count = readlnOrNull()?.toIntOrNull() ?: 0
    println("Hello, $name! Reading up to $count more lines:")

    var i = 1
    while (i <= count) {
        val line = readlnOrNull() ?: break
        println("  $i: $line")
        i++
    }
}
`,
  },
]

const SHIM_ID = '_ikpPlaygroundStdinInit'

function utf8ToBase64(s: string): string {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin)
}

/**
 * Build the source files to submit. When `stdin` is non-empty, appends a single
 * top-level property initializer at the end of `Main.kt` so `MainKt.<clinit>`
 * redirects `System.in` before `main` runs, without shifting any user line numbers.
 */
export function preparePlaygroundFiles(code: string, stdin: string): SourceFile[] {
  if (!stdin) return [{ name: PLAYGROUND_FILE, text: code }]
  const b64 = utf8ToBase64(stdin)
  const shim = `\nval ${SHIM_ID} = System.setIn(java.io.ByteArrayInputStream(java.util.Base64.getDecoder().decode("${b64}")))`
  return [{ name: PLAYGROUND_FILE, text: code + shim }]
}

/**
 * Remove any compiler noise caused by the appended stdin shim line and clamp
 * trailing syntax errors (such as an unclosed brace) back to the last user line.
 */
export function sanitizePlaygroundMessages(messages: CompilerMessage[], userLineCount: number): CompilerMessage[] {
  const out: CompilerMessage[] = []
  for (const m of messages) {
    if (m.file === PLAYGROUND_FILE && m.line > userLineCount) {
      if (m.severity !== 'ERROR' || m.message.includes(SHIM_ID)) continue
      out.push({ ...m, line: Math.max(1, userLineCount), col: 1 })
    } else {
      out.push(m)
    }
  }
  return out
}
