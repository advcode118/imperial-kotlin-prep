import java.io.BufferedReader
import java.io.PrintWriter
import kotlin.random.Random

// Four in a Row: reference solution.
// ROWS, COLUMNS, CONNECT and Slot are defined in Rules.kt.

// ---------------------------------------------------------------------------
// Part 1: Discs, columns and moves
// ---------------------------------------------------------------------------

enum class Disc(val symbol: Char) {
    RED('R'),
    YELLOW('Y');

    /** The other player's disc. */
    val opposite: Disc
        get() = when (this) {
            RED -> YELLOW
            YELLOW -> RED
        }
}

/** "a" -> 0, "d" -> 3, "g" -> 6. Anything that is not a single column letter gives null. */
fun parseColumn(text: String): Int? {
    if (text.length != 1) return null
    val column = text[0] - 'a'
    return if (column in 0 until COLUMNS) column else null
}

/** 0 -> 'a', 6 -> 'g'. */
fun columnName(column: Int): Char = 'a' + column

/** "a1" -> Slot(0, 0), "d3" -> Slot(2, 3). Anything that is not a slot on the board gives null. */
fun parseSlot(text: String): Slot? {
    if (text.length != 2) return null
    val column = parseColumn(text.take(1)) ?: return null
    val row = text[1] - '1'
    return if (row in 0 until ROWS) Slot(row, column) else null
}

/** A player drops a disc into a column. */
data class Move(val disc: Disc, val column: Int) {
    init {
        require(column in 0 until COLUMNS) { "There is no column $column" }
    }

    /** The move as it is written down: the disc's symbol, then the column letter, as in "Rd". */
    fun notation(): String = "${disc.symbol}${columnName(column)}"
}

// ---------------------------------------------------------------------------
// Part 2: The board
// ---------------------------------------------------------------------------

class Board {
    /** grid[row][column], with row 0 at the bottom. null means the slot is empty. */
    private val grid: Array<Array<Disc?>> = Array(ROWS) { arrayOfNulls<Disc>(COLUMNS) }

    operator fun get(slot: Slot): Disc? = grid[slot.row][slot.column]

    /** How many discs are in the column. */
    fun height(column: Int): Int = grid.count { row -> row[column] != null }

    /** Whether a disc can be dropped into the column. */
    fun canDrop(column: Int): Boolean = height(column) < ROWS

    /** Drops the disc into the column and returns the slot where it lands. */
    fun drop(disc: Disc, column: Int): Slot {
        require(canDrop(column)) { "Column ${columnName(column)} is full" }
        val row = height(column)
        grid[row][column] = disc
        return Slot(row, column)
    }

    /** Removes the top disc from the column and returns it. */
    fun lift(column: Int): Disc {
        val row = height(column) - 1
        val disc = requireNotNull(grid.getOrNull(row)?.get(column)) { "Column ${columnName(column)} is empty" }
        grid[row][column] = null
        return disc
    }

    fun isFull(): Boolean = (0 until COLUMNS).none { canDrop(it) }

    override fun toString(): String {
        val rows = (ROWS - 1 downTo 0).map { row ->
            "${row + 1} " + grid[row].joinToString(" ") { disc -> disc?.symbol?.toString() ?: "." }
        }
        val labels = "  " + (0 until COLUMNS).joinToString(" ") { columnName(it).toString() }
        return (rows + labels).joinToString("\n")
    }

    // Part 4

    /** The disc at a position that may be off the board. */
    private fun at(row: Int, column: Int): Disc? = grid.getOrNull(row)?.getOrNull(column)

    /** The disc with CONNECT in a line, or null if there is none. */
    fun winner(): Disc? {
        // Along a row, up a column, and up the two diagonals.
        val directions = listOf(0 to 1, 1 to 0, 1 to 1, 1 to -1)
        for (row in 0 until ROWS) {
            for (column in 0 until COLUMNS) {
                val disc = grid[row][column] ?: continue
                for ((dRow, dColumn) in directions) {
                    if ((1 until CONNECT).all { k -> at(row + k * dRow, column + k * dColumn) == disc }) return disc
                }
            }
        }
        return null
    }
}

// ---------------------------------------------------------------------------
// Part 3: The game
// ---------------------------------------------------------------------------

class Game {
    val board = Board()
    private val history: MutableList<Move> = mutableListOf()

    /** The moves made so far, oldest first. */
    val moves: List<Move>
        get() = history.toList()

    /** The disc of the player whose turn it is. */
    val turn: Disc
        get() = if (history.size % 2 == 0) Disc.RED else Disc.YELLOW

    fun legalMoves(): List<Move> =
        if (isOver()) emptyList()
        else (0 until COLUMNS).filter { board.canDrop(it) }.map { Move(turn, it) }

    fun parseMove(text: String): Move? {
        val column = parseColumn(text.trim()) ?: return null
        return Move(turn, column).takeIf { it in legalMoves() }
    }

    fun applyMove(move: Move) {
        require(move in legalMoves()) { "${move.notation()} is not a legal move" }
        board.drop(move.disc, move.column)
        history.add(move)
    }

    fun undoMove(): Move? {
        val move = history.removeLastOrNull() ?: return null
        board.lift(move.column)
        return move
    }

    /** Plays one move in each column named, in turn: playAll("dde"). */
    fun playAll(columns: String) {
        for (letter in columns) {
            applyMove(requireNotNull(parseMove(letter.toString())) { "Cannot play in column '$letter'" })
        }
    }

    // Part 4

    fun isOver(): Boolean = board.winner() != null || board.isFull()

    fun isDraw(): Boolean = board.isFull() && board.winner() == null
}

// ---------------------------------------------------------------------------
// Extension: players
// ---------------------------------------------------------------------------

interface Player {
    /** Chooses one of game.legalMoves(). Only called while the game is not over. */
    fun chooseMove(game: Game): Move
}

class RandomPlayer(private val random: Random) : Player {
    override fun chooseMove(game: Game): Move = game.legalMoves().random(random)
}

/** Whether dropping the disc into the column would complete a line. Leaves the board as it was. */
fun completesLine(board: Board, disc: Disc, column: Int): Boolean {
    board.drop(disc, column)
    val won = board.winner() == disc
    board.lift(column)
    return won
}

/** Wins if it can, otherwise blocks the opponent's win if there is one, otherwise asks the fallback. */
class GreedyPlayer(private val fallback: Player) : Player {
    override fun chooseMove(game: Game): Move {
        val moves = game.legalMoves()
        val me = game.turn
        return moves.firstOrNull { completesLine(game.board, me, it.column) }
            ?: moves.firstOrNull { completesLine(game.board, me.opposite, it.column) }
            ?: fallback.chooseMove(game)
    }
}

// ---------------------------------------------------------------------------
// Extension: the game loop
// ---------------------------------------------------------------------------

const val OPENING = "dd"

/**
 * Plays a game against whoever is on the other end of the two streams. `colour` ('R' or 'Y') is the
 * side `player` takes. Only the opening proposal and this side's moves are sent on `output`.
 */
fun playGame(
    colour: Char,
    output: PrintWriter,
    input: BufferedReader,
    player: Player = GreedyPlayer(RandomPlayer(Random.Default)),
) {
    // Handshake: Yellow proposes an opening; both sides then read the agreed one and use it.
    if (colour == 'Y') output.println(OPENING)
    val opening = input.readLine()?.trim() ?: return
    if (opening.length != 2) return
    val game = Game()
    for (letter in opening) {
        game.applyMove(game.parseMove(letter.toString()) ?: return)
    }

    val mine = if (colour == 'R') Disc.RED else Disc.YELLOW
    while (!game.isOver()) {
        if (game.turn == mine) {
            val move = player.chooseMove(game)
            game.applyMove(move)
            output.println(columnName(move.column))
        } else {
            val line = input.readLine() ?: return
            game.applyMove(game.parseMove(line) ?: return)
        }
    }
    val winner = game.board.winner()
    println(if (winner == null) "Draw" else "${winner.name} wins")   // for people, not the protocol
}
