import ui
from board import Board
import settings


class Game:
    def __init__(self, size: int, difficulty: str = "normal"):
        self.size = size
        self.difficulty = difficulty
        self.mine_count = settings.get_mine_count(self.size, self.difficulty)
        self.board = Board(size, self.mine_count)
        self.is_running = True
        self.first_move = True

    def game_sequence(self) -> bool:
        while self.is_running:
            selected_coordinates = ui.get_input(
                "\nSkriv in två koordinater av formen: 12 | 1 2 | 1,2\n> ", self.size
            )
            selected_action = ui.get_input(
                "\nVill du flagga [f] eller avslöja [r]\n> ", self.size, "action"
            )
            row, column = selected_coordinates
            self.make_move(row, column, selected_action == "f")

        return self.check_win()

    def make_move(self, row: int, column: int, flag: bool) -> None:
        if not self.is_running:
            return
        coordinates = (row, column)
        if self.first_move and not flag:
            safe = {
                (r, c)
                for r in range(row - 1, row + 2)
                for c in range(column - 1, column + 2)
                if 0 <= r < self.size and 0 <= c < self.size
            }
            self.board.add_mines(safe)
            self.board.count_adjacent_mines()
            self.first_move = False
        if flag:
            self.board.toggle_flagged(coordinates)
        else:
            self.reveal_selected_cell(coordinates)

        if self.check_win():
            self.is_running = False

    def get_status(self) -> str:
        if self.check_win():
            return "won"
        if self.is_running:
            return "playing"
        return "lost"

    def get_mines_left(self) -> int:
        count = sum(cell.is_flagged for row in self.board.grid for cell in row)
        return self.mine_count - count

    def reveal_selected_cell(self, coordinates: tuple[int, int]) -> None:
        row, column = coordinates
        cell = self.board.grid[row][column]

        if cell.is_flagged or cell.is_revealed:
            return

        if cell.is_mine:
            self.board.reveal_cell(coordinates)
            self.is_running = False
            return

        self.board.cell_reveal_algorithm(coordinates)

    def start(self) -> None:
        ui.print_grid(self.board)
        if self.game_sequence():
            self.end_game_win()
        else:
            self.end_game_loss()

    def check_win(self) -> bool:
        for row in self.board.grid:
            for cell in row:
                if not cell.is_mine and not cell.is_revealed:
                    return False
        return True

    def end_game_win(self) -> None:
        self.is_running = False
        ui.print_win()

    def end_game_loss(self) -> None:
        self.is_running = False
        ui.print_loss()
