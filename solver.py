def neighbors(row: int, column: int, size: int) -> list[tuple[int, int]]:
    return [
        (r, c)
        for r in range(row - 1, row + 2)
        for c in range(column - 1, column + 2)
        if (r, c) != (row, column)
        if 0 <= r < size and 0 <= c < size
    ]


def hidden_and_flagged(state, row, column) -> tuple[list, list]:
    hidden = []
    flagged = []

    for cell in neighbors(row, column, len(state)):
        r, c = cell
        if state[r][c]["revealed"]:
            continue
        elif state[r][c]["flagged"]:
            flagged.append(cell)
        else:
            hidden.append(cell)
    return (hidden, flagged)


def find_moves(state) -> tuple[set, set]:
    mines = set()
    safe = set()
    for r, row in enumerate(state):
        for c, cell in enumerate(row):
            if cell["number"] > 0:
                hidden, flagged = hidden_and_flagged(state, r, c)
                if cell["number"] == len(hidden) + len(flagged):
                    mines.update(hidden)
                elif cell["number"] == len(flagged):
                    safe.update(hidden)
    return mines, safe


def solve(game) -> str:
    while True:
        state = game.board.get_board_state()
        mines, safe = find_moves(state)
        for r, c in mines:
            game.make_move(r, c, True)
        for r, c in safe:
            game.make_move(r, c, False)
        if not mines and not safe:
            break
        if game.get_status() != "playing":
            break
    return game.get_status()


def find_cell(state):
    for r, row in enumerate(state):
        for c, cell in enumerate(row):
            if cell["number"] > 0:
                return (r, c)


from game import Game

g = Game()

from collections import Counter

results = Counter()
for _ in range(1000):
    g = Game()
    g.make_move(4, 4, False)
    results[solve(g)] += 1
print(results)
