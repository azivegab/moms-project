// Game setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const TILE_SIZE = 40;
const ROOM_WIDTH = 20;
const ROOM_HEIGHT = 15;
const PLAYER_SPEED = 3;
const ENEMY_SPEED = 1.5;

// Game state
let gameRunning = true;

// Player object
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: 20,
    color: '#00ff00',
    speed: PLAYER_SPEED,
    dx: 0,
    dy: 0
};

// Enemy object
const enemy = {
    x: 100,
    y: 100,
    size: 18,
    color: '#ff0000',
    speed: ENEMY_SPEED
};

// Room walls
const walls = [
    // Top wall
    { x: 0, y: 0, width: canvas.width, height: 10 },
    // Bottom wall
    { x: 0, y: canvas.height - 10, width: canvas.width, height: 10 },
    // Left wall
    { x: 0, y: 0, width: 10, height: canvas.height },
    // Right wall
    { x: canvas.width - 10, y: 0, width: 10, height: canvas.height }
];

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
});

// Update player movement
function updatePlayer() {
    // Reset velocity
    player.dx = 0;
    player.dy = 0;

    // Handle input
    if (keys['w']) player.dy = -player.speed;
    if (keys['s']) player.dy = player.speed;
    if (keys['a']) player.dx = -player.speed;
    if (keys['d']) player.dx = player.speed;

    // Normalize diagonal movement
    if (player.dx !== 0 && player.dy !== 0) {
        player.dx *= 0.707;
        player.dy *= 0.707;
    }

    // Calculate new position
    const newX = player.x + player.dx;
    const newY = player.y + player.dy;

    // Check wall collisions
    if (!checkWallCollision(newX, newY, player.size)) {
        player.x = newX;
        player.y = newY;
    }
}

// Update enemy AI
function updateEnemy() {
    // Calculate direction to player
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
        // Normalize direction
        const dirX = (dx / distance) * enemy.speed;
        const dirY = (dy / distance) * enemy.speed;

        // Calculate new position
        const newX = enemy.x + dirX;
        const newY = enemy.y + dirY;

        // Check wall collisions
        if (!checkWallCollision(newX, newY, enemy.size)) {
            enemy.x = newX;
            enemy.y = newY;
        }
    }
}

// Check collision with walls
function checkWallCollision(x, y, size) {
    for (const wall of walls) {
        if (x - size < wall.x + wall.width &&
            x + size > wall.x &&
            y - size < wall.y + wall.height &&
            y + size > wall.y) {
            return true;
        }
    }
    return false;
}

// Check collision between two circular objects
function checkCircleCollision(obj1, obj2) {
    const dx = obj1.x - obj2.x;
    const dy = obj1.y - obj2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < obj1.size + obj2.size;
}

// Draw functions
function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw player direction indicator
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(player.x + player.dx * 5, player.y + player.dy * 5);
    ctx.stroke();
}

function drawEnemy() {
    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw enemy eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(enemy.x - 5, enemy.y - 5, 3, 0, Math.PI * 2);
    ctx.arc(enemy.x + 5, enemy.y - 5, 3, 0, Math.PI * 2);
    ctx.fill();
}

function drawWalls() {
    ctx.fillStyle = '#444444';
    for (const wall of walls) {
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    }
}

function drawRoom() {
    // Draw floor
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(10, 10, canvas.width - 20, canvas.height - 20);
    
    // Draw grid pattern for floor
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    for (let x = 10; x < canvas.width; x += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 10);
        ctx.lineTo(x, canvas.height - 10);
        ctx.stroke();
    }
    for (let y = 10; y < canvas.height; y += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.lineTo(canvas.width - 10, y);
        ctx.stroke();
    }
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff0000';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Arial';
    ctx.fillText('The enemy caught you!', canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('Refresh to play again', canvas.width / 2, canvas.height / 2 + 50);
}

// Main game loop
function gameLoop() {
    if (!gameRunning) {
        drawGameOver();
        return;
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw game elements
    drawRoom();
    drawWalls();
    drawPlayer();
    drawEnemy();

    // Update game logic
    updatePlayer();
    updateEnemy();

    // Check collision between player and enemy
    if (checkCircleCollision(player, enemy)) {
        gameRunning = false;
    }

    // Continue game loop
    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
