const game = new Chess();

const statusElement = document.getElementById("chess-status");
const historyElement = document.getElementById("move-history");
// SES SİSTEMİ
let soundEnabled = true;

const chessSounds = {
    move: new Audio("https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-self.mp3"),
    capture: new Audio("https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/capture.mp3"),
    check: new Audio("https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/move-check.mp3"),
    castle: new Audio("https://images.chesscomfiles.com/chess-themes/sounds/_MP3_/default/castle.mp3")
};

function playChessSound(type) {
    if (!soundEnabled || !chessSounds[type]) return;

    const sound = chessSounds[type];

    sound.currentTime = 0;
    sound.play().catch(() => {});
}

function toggleSound() {
    soundEnabled = !soundEnabled;

    document.getElementById("sound-toggle").textContent =
        soundEnabled ? "🔊 Ses Açık" : "🔇 Ses Kapalı";
}

let selectedSquare = null;
let possibleMoves = [];

const board = Chessboard("chessboard", {
    position: "start",
    draggable: true,
    pieceTheme: "https://chessboardjs.com/img/chesspieces/alpha/{piece}.png",

    onDragStart: function (source, piece) {
        if (game.game_over()) return false;

        if (
            (game.turn() === "w" && piece.startsWith("b")) ||
            (game.turn() === "b" && piece.startsWith("w"))
        ) {
            return false;
        }
    },

  onDrop: function (source, target) {
    const move = game.move({
        from: source,
        to: target,
        promotion: "q"
    });

    selectedSquare = null;
    possibleMoves = [];

    if (move === null) return "snapback";

    playChessSound(
        move.captured ? "capture" :
        move.flags.includes("k") || move.flags.includes("q") ? "castle" :
        "move"
    );

    if (game.in_check()) {
        setTimeout(() => playChessSound("check"), 150);
    }

    updateGame();
},
    onSnapEnd: function () {
        board.position(game.fen());
    },

    onClick: function (square) {
        handleSquareClick(square);
    }
});

function handleSquareClick(square) {
    if (game.game_over()) return;

    if (selectedSquare && possibleMoves.includes(square)) {
        const move = game.move({
            from: selectedSquare,
            to: square,
            promotion: "q"
        });

        selectedSquare = null;
        possibleMoves = [];

       if (move) {
    playChessSound(move.captured ? "capture" : move.san === "O-O" || move.san === "O-O-O" ? "castle" : "move");

    if (game.in_check()) {
        playChessSound("check");
    }

    board.position(game.fen());
    updateGame();
}
        return;
    }

    const piece = game.get(square);

    if (piece && piece.color === game.turn()) {
        selectedSquare = square;

        possibleMoves = game.moves({
            square: square,
            verbose: true
        }).map(move => move.to);

        showHighlights();
    } else {
        selectedSquare = null;
        possibleMoves = [];
        removeHighlights();
    }
}

function showHighlights() {
    removeHighlights();

    if (selectedSquare) {
        document.querySelector(
            `[data-square="${selectedSquare}"]`
        )?.classList.add("selected-square");
    }

    possibleMoves.forEach(square => {
        document.querySelector(
            `[data-square="${square}"]`
        )?.classList.add("possible-move");
    });
}

function removeHighlights() {
    document.querySelectorAll(".selected-square, .possible-move")
        .forEach(square => {
            square.classList.remove("selected-square", "possible-move");
        });
}

function updateGame() {
    board.position(game.fen());
    updateChessStatus();
    updateHistory();
    removeHighlights();
}

function updateChessStatus() {
    if (game.in_checkmate()) {
        statusElement.textContent =
            "ŞAH MAT! " + (game.turn() === "w" ? "Siyah" : "Beyaz") + " kazandı! 🏆";
    } else if (game.in_draw()) {
        statusElement.textContent = "Berabere! ❤️";
    } else {
        statusElement.textContent =
            game.turn() === "w" ? "Beyazın sırası ♙" : "Siyahın sırası ♟";

        if (game.in_check()) {
            statusElement.textContent += " — ŞAH!";
        }
    }
}

function updateHistory() {
    if (!historyElement) return;

    const history = game.history();

    historyElement.innerHTML = "";

    for (let i = 0; i < history.length; i += 2) {
        const row = document.createElement("div");
        row.className = "move-row";

        row.textContent =
            `${Math.floor(i / 2) + 1}. ${history[i]} ${history[i + 1] || ""}`;

        historyElement.appendChild(row);
    }
}

function resetChess() {
    game.reset();
    selectedSquare = null;
    possibleMoves = [];
    board.start();
    removeHighlights();
    updateGame();
}

function undoMove() {
    game.undo();
    selectedSquare = null;
    possibleMoves = [];
    updateGame();
}

function flipBoard() {
    board.flip();
}

updateGame();

window.addEventListener("resize", function () {
    board.resize();
});