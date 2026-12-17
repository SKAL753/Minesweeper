def get_mine_count(size: int, difficulty: str = "normal") -> int:
    mine_percentages = {
        "easy": 0.10,
        "normal": 0.16,
        "hard": 0.22
    }

    percentage = mine_percentages[difficulty]

    return int(size ** 2 * percentage)