const board = document.getElementById("gameBoard");
const worldText = document.getElementById("world");
const timerText = document.getElementById("timer");
const movesText = document.getElementById("moves");
const message = document.getElementById("message");
const restartButton = document.getElementById("restart");

const worlds = [
    { name: "World 1", rows: 4, cols: 4, time: 0 },
    { name: "World 2", rows: 5, cols: 6, time: 15 },
    { name: "World 3", rows: 6, cols: 6, time: 15 }
];

const emojis = [
    "🍎", "🍌", "🍇", "🍓", "🍒", "🍍",
    "🥝", "🍉", "🥥", "🍋", "🍑", "🥭",
    "🍊", "🍐", "🫐", "🥑", "🍈", "🍏"
];

let currentWorld = 0;
let flippedCards = [];
let matches = 0;
let moves = 0;
let locked = false;
let timeLeft = 0;
let timerInterval = null;

function startGame() {
    clearInterval(timerInterval);

    const world = worlds[currentWorld];
    const totalCards = world.rows * world.cols;
    const pairs = totalCards / 2;

    let cards = emojis.slice(0, pairs);
    cards = [...cards, ...cards];

    cards.sort(() => Math.random() - 0.5);

    board.innerHTML = "";
    board.style.gridTemplateColumns =
        `repeat(${world.cols}, 1fr)`;

    worldText.textContent = world.name;

    flippedCards = [];
    matches = 0;
    moves = 0;
    locked = false;

    movesText.textContent = "Moves: 0";
    message.textContent = "";

    cards.forEach((emoji) => {
        const card = document.createElement("div");

        card.classList.add("card");
        card.dataset.emoji = emoji;
        card.textContent = "?";

        card.addEventListener("click", () => {
            flipCard(card);
        });

        board.appendChild(card);
    });

    if (world.time > 0) {
        timeLeft = world.time * 60;
        updateTimer();

        timerInterval = setInterval(() => {
            timeLeft--;
            updateTimer();

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                locked = true;
                message.textContent = "Time is over! Try again.";
            }
        }, 1000);
    } else {
        timerText.textContent = "No time limit";
    }
}

function updateTimer() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerText.textContent =
        `Time: ${minutes}:${String(seconds).padStart(2, "0")}`;
}

function flipCard(card) {
    if (
        locked ||
        card.classList.contains("matched") ||
        flippedCards.includes(card) ||
        timeLeft === 0 && worlds[currentWorld].time > 0
    ) {
        return;
    }

    card.textContent = card.dataset.emoji;
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesText.textContent = `Moves: ${moves}`;
        checkMatch();
    }
}

function checkMatch() {
    const [first, second] = flippedCards;

    if (first.dataset.emoji === second.dataset.emoji) {
        first.classList.add("matched");
        second.classList.add("matched");

        matches++;
        flippedCards = [];

        const totalPairs =
            (worlds[currentWorld].rows *
             worlds[currentWorld].cols) / 2;

        if (matches === totalPairs) {
            clearInterval(timerInterval);

            if (currentWorld < worlds.length - 1) {
                message.textContent =
                    "Congratulations! Next world unlocked!";

                setTimeout(() => {
                    currentWorld++;
                    startGame();
                }, 1500);
            } else {
                message.textContent =
                    `You completed all worlds in ${moves} moves!`;
            }
        }
    } else {
        locked = true;

        setTimeout(() => {
            first.textContent = "?";
            second.textContent = "?";

            flippedCards = [];
            locked = false;
        }, 1000);
    }
}

restartButton.addEventListener("click", () => {
    currentWorld = 0;
    startGame();
});

startGame();