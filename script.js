const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI elements
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');

// Game constants
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// Game state variables
let snake = [];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('neonSnakeHighScore') || 0;
let gameLoop;
let isPlaying = false;
let speed = 150;

// Theme colors
const colors = {
    snakeHead: '#39ff14', // neon green
    snakeBody: 'rgba(57, 255, 20, 0.6)',
    food: '#ff007f', // neon pink
    foodGlow: 'rgba(255, 0, 127, 0.8)',
    headGlow: 'rgba(57, 255, 20, 0.8)'
};

// Initialize high score display
highScoreElement.textContent = highScore;

// Event Listeners
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);
document.addEventListener('keydown', handleKeyPress);

function initGame() {
    // Initial snake at center
    snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    
    // Initial direction: up
    dx = 0;
    dy = -1;
    
    score = 0;
    scoreElement.textContent = score;
    speed = 150;
    
    spawnFood();
}

function startGame() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    initGame();
    isPlaying = true;
    
    if (gameLoop) clearInterval(gameLoop);
    gameLoop = setInterval(update, speed);
}

function update() {
    if (!isPlaying) return;

    // Move snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check collisions
    if (checkCollision(head)) {
        gameOver();
        return;
    }
    
    snake.unshift(head); // Add new head
    
    // Check if food eaten
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        spawnFood();
        
        // Increase speed slightly
        if (speed > 50) {
            speed -= 2;
            clearInterval(gameLoop);
            gameLoop = setInterval(update, speed);
        }
    } else {
        snake.pop(); // Remove tail if no food eaten
    }
    
    draw();
}

function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw food with neon glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = colors.foodGlow;
    ctx.fillStyle = colors.food;
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2, 
        food.y * gridSize + gridSize / 2, 
        gridSize / 2 - 2, 
        0, 
        Math.PI * 2
    );
    ctx.fill();
    
    // Draw snake
    snake.forEach((segment, index) => {
        // Neon glow for head
        if (index === 0) {
            ctx.shadowBlur = 15;
            ctx.shadowColor = colors.headGlow;
            ctx.fillStyle = colors.snakeHead;
        } else {
            ctx.shadowBlur = 5;
            ctx.shadowColor = colors.headGlow;
            ctx.fillStyle = colors.snakeBody;
        }
        
        // Slightly smaller than grid size to show separation
        ctx.fillRect(
            segment.x * gridSize + 1, 
            segment.y * gridSize + 1, 
            gridSize - 2, 
            gridSize - 2
        );
    });
    
    // Reset shadow
    ctx.shadowBlur = 0;
}

function spawnFood() {
    let validPos = false;
    while (!validPos) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        // Check if food spawned on snake
        validPos = true;
        for (let segment of snake) {
            if (segment.x === food.x && segment.y === food.y) {
                validPos = false;
                break;
            }
        }
    }
}

function checkCollision(head) {
    // Wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }
    
    // Self collision
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            return true;
        }
    }
    
    return false;
}

function gameOver() {
    isPlaying = false;
    clearInterval(gameLoop);
    
    // Update high score
    if (score > highScore) {
        highScore = score;
        highScoreElement.textContent = highScore;
        localStorage.setItem('neonSnakeHighScore', highScore);
    }
    
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function handleKeyPress(e) {
    if (!isPlaying) {
        // Allow starting game with Enter or Space
        if ((e.key === 'Enter' || e.key === ' ') && 
            !startScreen.classList.contains('hidden') || 
            !gameOverScreen.classList.contains('hidden')) {
            startGame();
        }
        return;
    }
    
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }

    const key = e.key;
    
    // Prevent 180-degree turns
    if (key === 'ArrowUp' && dy !== 1) {
        dx = 0; dy = -1;
    } else if (key === 'ArrowDown' && dy !== -1) {
        dx = 0; dy = 1;
    } else if (key === 'ArrowLeft' && dx !== 1) {
        dx = -1; dy = 0;
    } else if (key === 'ArrowRight' && dx !== -1) {
        dx = 1; dy = 0;
    }
}

// Initial draw (empty board)
draw();
