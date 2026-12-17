from flask import Flask, jsonify, render_template, request

from game import Game

app = Flask(__name__)


current_game = None


def build_state():
    return {
        "board": current_game.board.get_board_state(),
        "mines_left": current_game.get_mines_left(),
        "status": current_game.get_status(),
    }


@app.route("/")
def menu_page():
    return render_template("menu.html")


@app.route("/game")
def game_page():
    return render_template("index.html")


@app.route("/api/new", methods=["POST"])
def new_game():
    global current_game
    data = request.get_json()
    size = data.get("size", 9)
    difficulty = data.get("difficulty", "normal")
    current_game = Game(size, difficulty)
    return jsonify(build_state())


@app.route("/api/move", methods=["POST"])
def move():
    data = request.get_json()
    current_game.make_move(data["row"], data["column"], data["flag"])
    return jsonify(build_state())


if __name__ == "__main__":
    app.run(debug=True)
