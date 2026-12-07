const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("game-status");

let currentPlayer = "X";
let gameActive = true;

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

cells.forEach((cell) => {

    cell.addEventListener("click", () => {

        if (cell.textContent !== "" || !gameActive) {
            return;
        }

        cell.textContent = currentPlayer;

        if (checkWinner()) {

            statusText.textContent =
                currentPlayer + " kazandı! 🎉";

            gameActive = false;
            return;

        }

        if ([...cells].every(cell => cell.textContent !== "")) {

            statusText.textContent = "Berabere! ❤️";
            gameActive = false;
            return;

        }

        currentPlayer = currentPlayer === "X" ? "O" : "X";

        statusText.textContent = "Sıra: " + currentPlayer;

    });

});

function checkWinner() {

    return winningCombinations.some(combination => {

        return combination.every(index => {

            return cells[index].textContent === currentPlayer;

        });

    });

}

function restartGame() {

    cells.forEach(cell => {
        cell.textContent = "";
    });

    currentPlayer = "X";
    gameActive = true;

    statusText.textContent = "Sıra: X";

}