const startButton = document.querySelector("#start-button");
const sizeSelect = document.querySelector("#board-size");
const difficultySelect = document.querySelector("#difficulty");

startButton.addEventListener("click", () => {
    const params = new URLSearchParams({
        size: sizeSelect.value,
        difficulty: difficultySelect.value
    });

    window.location.href = `/game?${params}`;
});
