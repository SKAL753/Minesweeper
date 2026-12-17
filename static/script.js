const LONG_PRESS_MS = 400;
 
let flagMode = false;
let state = null;
let seconds = 0;
let timerId = null;

 
// Långtryck
let pressTimer = null;
let longPressFired = false;
 
const gameBoard = document.querySelector("#game-board");
const restartButton = document.querySelector("#restart-button");
const flagButton = document.querySelector("#flag-button");
const mineCount = document.querySelector("#mine-count");
const timer = document.querySelector("#timer");
const message = document.querySelector("#game-message");
const params = new URLSearchParams(window.location.search);
let size = Number(params.get("size")) || 9;
const difficulty = params.get("difficulty") || "normal";
 
/* ---------- API-lager ---------- */
 
async function apiNewGame(size, difficulty) {
    const r = await fetch("/api/new", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ size, difficulty })
    });

    return r.json();
}
 
async function apiMove(row, column, flag) {
    const r = await fetch("/api/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row, column, flag })
    });
    return r.json();
}
 
/* ---------- Rendering ---------- */
 
function createBoard() {
    gameBoard.innerHTML = "";

    gameBoard.style.setProperty("--board-size", size);

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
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
            const el = cells[i * state.board.length + j];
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

    if (timerId === null && !flag) startTimer();

    state = await apiMove(row, column, flag);

    if (state.status !== "playing") {
        clearInterval(timerId);
    }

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

function startTimer() {
    timerId = setInterval(() => {
        seconds++;
        timer.textContent = String(seconds).padStart(3, "0");
    }, 1000);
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

    clearInterval(timerId);
    timerId = null;
    seconds = 0;
    timer.textContent = "000";

    state = await apiNewGame(size);

    size = state.board.length;

    createBoard();
    render();
}
 
startGame();
 