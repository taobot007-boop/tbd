const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const messageEl = document.getElementById('message');

// 游戏配置
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

// 游戏状态
let snake, food, direction, nextDirection, score, gameRunning, gameLoop;

function init() {
    const centerX = Math.floor(TILE_COUNT / 2);
    const centerY = Math.floor(TILE_COUNT / 2);
    snake = [{ x: centerX, y: centerY }];
    direction = { x: 0, y: 0 };
    nextDirection = { x: 0, y: 0 };
    score = 0;
    scoreEl.textContent = '0';
    gameRunning = false;
    spawnFood();
    draw();
}

function spawnFood() {
    // 收集所有空闲格子，确保食物不与蛇身重叠
    const occupied = new Set(snake.map(seg => `${seg.x},${seg.y}`));
    const freeCells = [];
    for (let x = 0; x < TILE_COUNT; x++) {
        for (let y = 0; y < TILE_COUNT; y++) {
            if (!occupied.has(`${x},${y}`)) {
                freeCells.push({ x, y });
            }
        }
    }
    if (freeCells.length === 0) return; // 蛇占满了整个画布（胜利）
    food = freeCells[Math.floor(Math.random() * freeCells.length)];
}

function update() {
    direction = { ...nextDirection };

    // 计算新头部位置
    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    // 碰墙检测
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // 碰自己检测
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    // 吃食物检测
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreEl.textContent = score;
        spawnFood();
    } else {
        snake.pop();
    }

    draw();
}

function draw() {
    // 清空画布
    ctx.fillStyle = '#16213e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 画网格（淡色）
    ctx.strokeStyle = '#1a2744';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i * GRID_SIZE, 0);
        ctx.lineTo(i * GRID_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * GRID_SIZE);
        ctx.lineTo(canvas.width, i * GRID_SIZE);
        ctx.stroke();
    }

    // 画蛇
    snake.forEach((seg, i) => {
        const brightness = 1 - (i / snake.length) * 0.4;
        ctx.fillStyle = i === 0
            ? '#4ecca3'
            : `rgb(${Math.floor(78 * brightness)}, ${Math.floor(204 * brightness)}, ${Math.floor(163 * brightness)})`;
        ctx.fillRect(seg.x * GRID_SIZE + 1, seg.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(seg.x * GRID_SIZE + 2, seg.y * GRID_SIZE + 2, GRID_SIZE / 2 - 2, GRID_SIZE / 2 - 2);
    });

    // 画食物
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    // 食物高光
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2 - 2,
        food.y * GRID_SIZE + GRID_SIZE / 2 - 2,
        3,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

function startGame() {
    if (gameRunning) return;
    gameRunning = true;
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    messageEl.textContent = '';
    messageEl.className = 'message';
    gameLoop = setInterval(update, 120);
}

function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    messageEl.textContent = `游戏结束！得分: ${score}  按空格键重新开始`;
    messageEl.className = 'message gameover';
}

function restart() {
    clearInterval(gameLoop);
    init();
    messageEl.textContent = '按 空格键 开始游戏';
    messageEl.className = 'message';
}

// 键盘控制
document.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp': case 'w': case 'W':
            if (gameRunning && direction.y !== 1) nextDirection = { x: 0, y: -1 };
            break;
        case 'ArrowDown': case 's': case 'S':
            if (gameRunning && direction.y !== -1) nextDirection = { x: 0, y: 1 };
            break;
        case 'ArrowLeft': case 'a': case 'A':
            if (gameRunning && direction.x !== 1) nextDirection = { x: -1, y: 0 };
            break;
        case 'ArrowRight': case 'd': case 'D':
            if (gameRunning && direction.x !== -1) nextDirection = { x: 1, y: 0 };
            break;
        case ' ':
            e.preventDefault();
            if (gameRunning) return;
            if (snake.length > 1 || score > 0) {
                restart();
            }
            startGame();
            break;
    }
});

// 初始化游戏
init();
