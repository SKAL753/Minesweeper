from flask import Flask, render_template, jsonify, request
from game import Game

app = Flask(__name__)

game = Game()
game.setup_board()

def build_state():
    return {
        "board": game.board.get_board_state(),
        "mines_left":   game.get_mines_left(),
        "status": game.get_status(),
    }

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/ping")
def test():
    return jsonify({"ok": True})

@app.route("/api/new")
def new_game():
    global game
    game = Game()
    game.setup_board()
    return jsonify(build_state())

@app.route("/api/move", methods=["POST"])
def move():
    data = request.get_json()
    game.make_move(data["row"], data["column"], data["flag"])
    return jsonify(build_state())

if __name__ == "__main__":
    app.run(debug=True)