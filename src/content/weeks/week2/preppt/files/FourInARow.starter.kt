// Four in a Row: replace each TODO() with your implementation.
// ROWS, COLUMNS, CONNECT and Slot are defined in Rules.kt.

// ---------------------------------------------------------------------------
// Part 1: Discs, columns and moves
// ---------------------------------------------------------------------------

enum class Disc(val symbol: Char) {
    RED('R'),
    YELLOW('Y');

    /** The other player's disc. */
    val opposite: Disc
        get() = TODO()
}

/** "a" -> 0, "d" -> 3, "g" -> 6. Anything that is not a single column letter gives null. */
fun parseColumn(text: String): Int? = TODO()

/** 0 -> 'a', 6 -> 'g'. */
fun columnName(column: Int): Char = TODO()

/** "a1" -> Slot(0, 0), "d3" -> Slot(2, 3). Anything that is not a slot on the board gives null. */
fun parseSlot(text: String): Slot? = TODO()

/** A player drops a disc into a column. */
data class Move(val disc: Disc, val column: Int) {
    init {
        // Part 1: reject a column that is not on the board.
    }

    /** The move as it is written down: the disc's symbol, then the column letter, as in "Rd". */
    fun notation(): String = TODO()
}

// ---------------------------------------------------------------------------
// Part 2: The board
// ---------------------------------------------------------------------------

class Board {
    /** grid[row][column], with row 0 at the bottom. null means the slot is empty. */
    private val grid: Array<Array<Disc?>> = TODO()

    operator fun get(slot: Slot): Disc? = TODO()

    /** How many discs are in the column. */
    fun height(column: Int): Int = TODO()

    /** Whether a disc can be dropped into the column. */
    fun canDrop(column: Int): Boolean = TODO()

    /** Drops the disc into the column and returns the slot where it lands. */
    fun drop(disc: Disc, column: Int): Slot = TODO()

    /** Removes the top disc from the column and returns it. */
    fun lift(column: Int): Disc = TODO()

    fun isFull(): Boolean = TODO()

    override fun toString(): String = TODO()

    // Part 4

    /** The disc with CONNECT in a line, or null if there is none. */
    fun winner(): Disc? = TODO()
}

// ---------------------------------------------------------------------------
// Part 3: The game
// ---------------------------------------------------------------------------

class Game {
    val board = Board()
    private val history: MutableList<Move> = mutableListOf()

    /** The moves made so far, oldest first. */
    val moves: List<Move>
        get() = TODO()

    /** The disc of the player whose turn it is. */
    val turn: Disc
        get() = TODO()

    fun legalMoves(): List<Move> = TODO()

    fun parseMove(text: String): Move? = TODO()

    fun applyMove(move: Move) {
        TODO()
    }

    fun undoMove(): Move? = TODO()

    /** Plays one move in each column named, in turn: playAll("dde"). */
    fun playAll(columns: String) {
        TODO()
    }

    // Part 4

    fun isOver(): Boolean = TODO()

    fun isDraw(): Boolean = TODO()
}

// ---------------------------------------------------------------------------
// Extensions
//
// Nothing is provided for these. Add the Player interface, RandomPlayer,
// GreedyPlayer and playGame() below, using the signatures given in the
// exercise text. RandomPlayer needs `import kotlin.random.Random`, and
// playGame() needs `import java.io.BufferedReader` and
// `import java.io.PrintWriter`, at the top of this file.
// ---------------------------------------------------------------------------
