const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const gridSize = 20;
let snake = [{ x: 200, y: 200 }];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem("snakeHighScore") || 0;
let gameInterval;
let isGameOver = false;

document.getElementById("high-score").innerText = highScore;

// Place first food
placeFood();

document.addEventListener("keydown", changeDirection);
document.getElementById("restartBtn").addEventListener("click", resetGame);

// Start game loop
function main() {
    if (isGameOver) {
        document.getElementById("restartBtn").style.display = "inline-block";
        return;
    }

    setTimeout(function onTick() {
        clearCanvas();
        drawFood();
        advanceSnake();
        drawSnake();
        main();
    }, 100);
}

main();

function clearCanvas() {
    ctx.fillStyle = "black";
    ctx.strokeStyle = "#00ff41";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#00ff41" : "#00cc33";
        ctx.strokeStyle = "black";
        ctx.fillRect(part.x, part.y, gridSize, gridSize);
        ctx.strokeRect(part.x, part.y, gridSize, gridSize);
    });
}

function advanceSnake() {
    if (dx === 0 && dy === 0) return; // Wait for first input
    
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check collisions
    if (
        head.x < 0 || head.x >= canvas.width || 
        head.y < 0 || head.y >= canvas.height || 
        snake.some(part => part.x === head.x && part.y === head.y)
    ) {
        isGameOver = true;
        return;
    }

    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        document.getElementById("score").innerText = score;
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("snakeHighScore", highScore);
            document.getElementById("high-score").innerText = highScore;
        }
        placeFood();
    } else {
        snake.pop();
    }
}

function randomGridPosition(min, max) {
    return Math.round((Math.random() * (max - min) + min) / gridSize) * gridSize;
}

function placeFood() {
    food.x = randomGridPosition(0, canvas.width - gridSize);
    food.y = randomGridPosition(0, canvas.height - gridSize);
    
    snake.forEach(function isFoodOnSnake(part) {
        if (part.x === food.x && part.y === food.y) placeFood();
    });
}

function drawFood() {
    ctx.fillStyle = "red";
    ctx.strokeStyle = "darkred";
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
    ctx.strokeRect(food.x, food.y, gridSize, gridSize);
}

function changeDirection(event) {
    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    const keyPressed = event.keyCode;
    
    // Check current direction so snake can't reverse onto itself
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -gridSize;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -gridSize;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = gridSize;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = gridSize;
    }
}

function resetGame() {
    snake = [{ x: 200, y: 200 }];
    dx = 0;
    dy = 0;
    score = 0;
    document.getElementById("score").innerText = score;
    document.getElementById("restartBtn").style.display = "none";
    isGameOver = false;
    placeFood();
    main();
}
