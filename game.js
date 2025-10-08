const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const scoreDisplay = document.getElementById('score');
const gameStatus = document.getElementById('game-status');

let score = 0;
let gameStarted = false;
let aiSequence = [];
let playerSequence = [];
let turn = 'ai'; // can be 'ai' or 'player'
let isDemonstrating = false;

const danceMoves = {
    IDLE: 'idle',
    LEFT_PUNCH: 'left_punch',
    RIGHT_PUNCH: 'right_punch',
    SHAKE: 'shake'
};

class Character {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.danceMove = danceMoves.IDLE;
    }

    draw() {
        ctx.fillStyle = this.color;
        // Body
        ctx.fillRect(this.x - 25, this.y - 50, 50, 100);
        // Head
        ctx.beginPath();
        ctx.arc(this.x, this.y - 70, 30, 0, Math.PI * 2);
        ctx.fill();

        // Dance moves
        if (this.danceMove === danceMoves.LEFT_PUNCH) {
            ctx.fillRect(this.x - 65, this.y - 40, 40, 10); // Left arm
        } else if (this.danceMove === danceMoves.RIGHT_PUNCH) {
            ctx.fillRect(this.x + 25, this.y - 40, 40, 10); // Right arm
        } else if (this.danceMove === danceMoves.SHAKE) {
            const offsetX = Math.random() * 4 - 2;
            const offsetY = Math.random() * 4 - 2;
            ctx.fillRect(this.x - 25 + offsetX, this.y - 50 + offsetY, 50, 100);
        }
    }
}

const player = new Character(200, 400, 'green');
const ai = new Character(600, 400, 'purple');

startButton.addEventListener('click', () => {
    gameStarted = true;
    startButton.style.display = 'none';
    startNewRound();
});

window.addEventListener('keydown', (e) => {
    if (turn !== 'player' || isDemonstrating) return;

    let move = null;
    if (e.key === 'a') {
        move = danceMoves.LEFT_PUNCH;
    } else if (e.key === 's') {
        move = danceMoves.SHAKE;
    } else if (e.key === 'd') {
        move = danceMoves.RIGHT_PUNCH;
    }

    if (move) {
        player.danceMove = move;
        playerSequence.push(move);
        setTimeout(() => player.danceMove = danceMoves.IDLE, 200);

        if (playerSequence.length === aiSequence.length) {
            checkSequences();
        }
    }
});

function startNewRound() {
    playerSequence = [];
    turn = 'ai';
    isDemonstrating = true;

    const moves = [danceMoves.LEFT_PUNCH, danceMoves.RIGHT_PUNCH, danceMoves.SHAKE];
    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    aiSequence.push(randomMove);

    demonstrateSequence();
}

function demonstrateSequence() {
    let i = 0;
    const interval = setInterval(() => {
        if (i >= aiSequence.length) {
            clearInterval(interval);
            ai.danceMove = danceMoves.IDLE;
            turn = 'player';
            isDemonstrating = false;
            return;
        }

        const move = aiSequence[i];
        ai.danceMove = move;
        setTimeout(() => ai.danceMove = danceMoves.IDLE, 500);

        i++;
    }, 1000);
}

function checkSequences() {
    let correct = playerSequence.every((move, index) => move === aiSequence[index]);

    if (correct) {
        score++;
        scoreDisplay.textContent = `Score: ${score}`;
        setTimeout(startNewRound, 1000);
    } else {
        gameStarted = false;
        startButton.style.display = 'block';
        startButton.textContent = 'Game Over! Try Again?';
        aiSequence = [];
        score = 0;
        scoreDisplay.textContent = `Score: ${score}`;
    }
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameStarted) {
        player.draw();
        ai.draw();

        ctx.font = "24px 'Creepster', cursive";
        ctx.fillStyle = "#eee";
        ctx.textAlign = "center";
        if (turn === 'ai' && isDemonstrating) {
            ctx.fillText("AI's Turn: Watch!", canvas.width / 2, 50);
            gameStatus.textContent = "AI's Turn";
        } else if (turn === 'player') {
            ctx.fillText("Your Turn! (A, S, D)", canvas.width / 2, 50);
            gameStatus.textContent = "Player's Turn";
        }
    } else {
        ctx.font = "30px 'Creepster', cursive";
        ctx.fillStyle = "#eee";
        ctx.textAlign = "center";
        ctx.fillText("Click 'Start Game' to begin!", canvas.width / 2, canvas.height / 2);
        gameStatus.textContent = "Game Over";
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();