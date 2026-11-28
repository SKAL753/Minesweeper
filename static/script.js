const SIZE = 9;
const LONG_PRESS_MS = 400;
 
let flagMode = false;
let state = null;
 
// Långtryck
let pressTimer = null;
let longPressFired = false;
 
const gameBoard = document.querySelector("#game-board");
const restartButton = document.querySelector("#restart-button");
const flagButton = document.querySelector("#flag-button");
const mineCount = document.querySelector("#mine-count");
const timer = document.querySelector("#timer");
const message = document.querySelector("#game-message");
 
/* ---------- API-lager: byt ut mot fetch till Flask senare ---------- */
 
async function apiNewGame() {
    // senare: const r = await fetch("/api/new"); return r.json();
    const board = Array.from({ length: SIZE }, () =>
        Array.from({ length: SIZE }, () => ({
            revealed: false, flagged: false, mine: false, number: 0
        }))
    );
    return { board, mines_left: 16, status: "playing", time: 0 };
}
 
async function apiMove(row, column, flag) {
    // senare:
    // const r = await fetch("/api/move", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ row, column, flag })
    // });
    // return r.json();
    const cell = state.board[row][column];
    if (flag) cell.flagged = !cell.flagged;
    else if (!cell.flagged) cell.revealed = true;
    return state;
}
 
/* ---------- Rendering ---------- */
 
function createBoard() {
    gameBoard.innerHTML = "";
    for (let i = 0; i < SIZE; i++) {
        for (let j = 0; j < SIZE; j++) {
            const el = document.createElement("div");
            el.className = "cell";
            el.dataset.row = i;
            el.dataset.column = j;
            gameBoard.appendChild(el);
        }
    }
}
 
function render() {
    const cells = gameBoard.children;
 
    state.board.forEach((row, i) => {
        row.forEach((cell, j) => {
            const el = cells[i * SIZE + j];
            el.className = "cell";
            el.textContent = "";
            delete el.dataset.number;
 
            if (cell.revealed) {
                el.classList.add("revealed");
                if (cell.mine) {
                    el.classList.add("mine");
                    el.textContent = "💣";
                } else if (cell.number > 0) {
                    el.textContent = cell.number;
                    el.dataset.number = cell.number;
                }
            } else if (cell.flagged) {
                el.classList.add("flagged");
            }
        });
    });
 
    mineCount.textContent = String(state.mines_left).padStart(3, "0");
    timer.textContent = String(state.time).padStart(3, "0");
 
    const messages = {
        playing: "Good luck!",
        won: "You won! 🎉",
        lost: "Game over"
    };
    message.textContent = messages[state.status];
}
 
/* ---------- Hjälpfunktioner ---------- */
 
async function handleMove(row, column, flag) {
    if (state.status !== "playing") return;
    state = await apiMove(row, column, flag);
    render();
}
 
function cellFromEvent(event) {
    const el = event.target.closest(".cell");
    if (!el) return null;
    return {
        row: Number(el.dataset.row),
        column: Number(el.dataset.column)
    };
}
 
function cancelPress() {
    clearTimeout(pressTimer);
    pressTimer = null;
}
 
/* ---------- Events ---------- */
 
// Håll ner musen (eller fingret) på en ruta för att flagga den
gameBoard.addEventListener("pointerdown", (event) => {
    longPressFired = false;
 
    // Bara vänsterklick / tryck, inte högerklick
    if (event.button !== 0) return;
 
    const pos = cellFromEvent(event);
    if (!pos) return;
 
    cancelPress();
    pressTimer = setTimeout(() => {
        longPressFired = true;
        handleMove(pos.row, pos.column, true);
    }, LONG_PRESS_MS);
});
 
gameBoard.addEventListener("pointerup", cancelPress);
gameBoard.addEventListener("pointerleave", cancelPress);
gameBoard.addEventListener("pointercancel", cancelPress);
 
// Vanligt klick (ignoreras om ett långtryck precis flaggade rutan)
gameBoard.addEventListener("click", (event) => {
    if (longPressFired) {
        longPressFired = false;
        return;
    }
 
    const pos = cellFromEvent(event);
    if (!pos) return;
 
    handleMove(pos.row, pos.column, flagMode);
});
 
// Högerklick = flagga på desktop
gameBoard.addEventListener("contextmenu", (event) => {
    event.preventDefault();
 
    // På mobil skickas contextmenu efter ett långtryck som redan flaggat
    if (longPressFired) return;
 
    const pos = cellFromEvent(event);
    if (!pos) return;
 
    handleMove(pos.row, pos.column, true);
});
 
flagButton.addEventListener("click", () => {
    flagMode = !flagMode;
    flagButton.classList.toggle("active", flagMode);
    flagButton.setAttribute("aria-pressed", flagMode);
});
 
restartButton.addEventListener("click", startGame);
 
async function startGame() {
    flagMode = false;
    flagButton.classList.remove("active");
    flagButton.setAttribute("aria-pressed", false);
    state = await apiNewGame();
    createBoard();
    render();
}
 
startGame();
 