// Provided file. You do not need to change anything here.

/** The board has ROWS rows, numbered 1 to 6 from the bottom when written down. */
const val ROWS = 6

/** The board has COLUMNS columns, lettered a to g from the left when written down. */
const val COLUMNS = 7

/** How many discs in an unbroken line win the game. */
const val CONNECT = 4

/**
 * One place on the board. Both numbers count from 0: row 0 is the bottom row and column 0 is the
 * left-hand column, so the square written "a1" is Slot(0, 0) and "g6" is Slot(5, 6).
 */
data class Slot(val row: Int, val column: Int)
