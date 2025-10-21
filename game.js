// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const GRAVITY = 0.4;
const JUMP_STRENGTH = -12;
const PLATFORM_WIDTH = 70;
const PLATFORM_HEIGHT = 15;
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 40;
const INITIAL_PLATFORM_COUNT = 7;

// Game state
let gameRunning = true;
let score = 0;
let highScore = localStorage.getItem('doodleJumpHighScore') || 0;

// Player object
const player = {
    x: canvas.width / 2 - PLAYER_WIDTH / 2,
    y: canvas.height - 150,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    velocityY: 0,
    velocityX: 0,
    speed: 5,
    jumping: false
};

// Platforms array
let platforms = [];

// Controls
const keys = {
    left: false,
    right: false
};

// Initialize game
function init() {
    // Create initial platforms
    platforms = [];

    // Starting platform
    platforms.push({
        x: canvas.width / 2 - PLATFORM_WIDTH / 2,
        y: canvas.height - 100,
        width: PLATFORM_WIDTH,
        height: PLATFORM_HEIGHT
    });

    // Generate platforms going up
    let lastY = canvas.height - 100;
    for (let i = 0; i < INITIAL_PLATFORM_COUNT; i++) {
        lastY -= Math.random() * 80 + 60;
        platforms.push({
            x: Math.random() * (canvas.width - PLATFORM_WIDTH),
            y: lastY,
            width: PLATFORM_WIDTH,
            height: PLATFORM_HEIGHT
        });
    }

    // Reset player
    player.x = canvas.width / 2 - PLAYER_WIDTH / 2;
    player.y = canvas.height - 150;
    player.velocityY = 0;
    player.velocityX = 0;

    // Reset game state
    gameRunning = true;
    score = 0;
    updateScore();

    // Hide game over screen
    document.getElementById('gameOver').classList.add('hidden');
}

// Draw player (as a simple doodler character)
function drawPlayer() {
    // Body (green circle)
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height / 2, player.width / 2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 3, player.y + player.height / 3, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + 2 * player.width / 3, player.y + player.height / 3, 6, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(player.x + player.width / 3, player.y + player.height / 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.x + 2 * player.width / 3, player.y + player.height / 3, 3, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x + player.width / 2, player.y + player.height / 2, 12, 0, Math.PI);
    ctx.stroke();
}

// Draw platform
function drawPlatform(platform) {
    // Platform shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(platform.x + 2, platform.y + 2, platform.width, platform.height);

    // Platform
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);

    // Platform highlight
    ctx.fillStyle = '#A0522D';
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height / 2);
}

// Update player position
function updatePlayer() {
    // Apply gravity
    player.velocityY += GRAVITY;
    player.y += player.velocityY;

    // Horizontal movement
    if (keys.left) {
        player.x -= player.speed;
    }
    if (keys.right) {
        player.x += player.speed;
    }

    // Wrap around screen horizontally
    if (player.x > canvas.width) {
        player.x = -player.width;
    } else if (player.x < -player.width) {
        player.x = canvas.width;
    }

    // Check platform collisions (only when falling)
    if (player.velocityY > 0) {
        platforms.forEach(platform => {
            if (
                player.x + player.width > platform.x &&
                player.x < platform.x + platform.width &&
                player.y + player.height > platform.y &&
                player.y + player.height < platform.y + platform.height + player.velocityY
            ) {
                player.velocityY = JUMP_STRENGTH;
                player.jumping = true;
            }
        });
    }

    // Move platforms down when player reaches middle
    if (player.y < canvas.height / 2 && player.velocityY < 0) {
        const offset = Math.abs(player.velocityY);
        player.y += offset;

        // Move all platforms down
        platforms.forEach(platform => {
            platform.y += offset;
        });

        // Update score
        score += Math.floor(offset);
        updateScore();

        // Remove platforms that go off screen
        platforms = platforms.filter(platform => platform.y < canvas.height);

        // Add new platforms at top
        while (platforms.length < INITIAL_PLATFORM_COUNT) {
            const lastPlatform = platforms[platforms.length - 1];
            platforms.push({
                x: Math.random() * (canvas.width - PLATFORM_WIDTH),
                y: lastPlatform.y - Math.random() * 80 - 60,
                width: PLATFORM_WIDTH,
                height: PLATFORM_HEIGHT
            });
        }
    }

    // Game over if player falls below screen
    if (player.y > canvas.height) {
        gameOver();
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('highScore').textContent = highScore;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('doodleJumpHighScore', highScore);
    }
}

// Game over
function gameOver() {
    gameRunning = false;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Draw everything
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw platforms
    platforms.forEach(platform => {
        drawPlatform(platform);
    });

    // Draw player
    drawPlayer();
}

// Game loop
function gameLoop() {
    if (gameRunning) {
        updatePlayer();
        draw();
    }
    requestAnimationFrame(gameLoop);
}

// Keyboard event listeners
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
});

// Button event listeners
document.getElementById('restartBtn').addEventListener('click', init);
document.getElementById('playAgainBtn').addEventListener('click', init);

// Initialize and start game
init();
gameLoop();
