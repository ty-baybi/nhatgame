// ====== PIXEL ART SPRITES ======
const SPRITES = {
    // Cat sprite facing right (16x16 pixel grid, color indices)
    cat: {
        pixels: [
            "................",
            "..22.......22...",
            ".2332.....2332..",
            ".23332...23332..",
            "..233333333320..",
            "..233333333320..",
            "..230330330320..",
            "..233113113320..",
            "..233333333320..",
            "..230333333020..",
            "..233300033320..",
            "...2333333320...",
            "...2233333220...",
            "....22222220....",
            "...22.0..22.0...",
            "...00.....00...."
        ],
        palette: { '0': '#000', '1': '#44ff88', '2': '#ff9944', '3': '#ffcc88' }
    },
    key: {
        pixels: [
            "................",
            "................",
            "....44444.......",
            "...4455544......",
            "...4544454......",
            "...4544454......",
            "...4455544......",
            "....44444.......",
            "......44........",
            "......44........",
            "......4444......",
            "......44........",
            "......4444......",
            "......44........",
            "................",
            "................"
        ],
        palette: { '4': '#ffdd44', '5': '#ffaa00' }
    },
    door_locked: {
        pixels: [
            "..66666666666...",
            "..67777777776...",
            "..67666666676...",
            "..67688886676...",
            "..67688886676...",
            "..67688886676...",
            "..67666666676...",
            "..67777777776...",
            "..67666666676...",
            "..67666866676...",
            "..67666866676...",
            "..67666666676...",
            "..67777777776...",
            "..67666666676...",
            "..66666666666...",
            "................"
        ],
        palette: { '6': '#884422', '7': '#aa6633', '8': '#ff4466' }
    },
    door_open: {
        pixels: [
            "..99999999999...",
            "..9AAAAAAAAA9...",
            "..9A999999A99...",
            "..9A9BBBB9A99...",
            "..9A9BBBB9A99...",
            "..9A9BBBB9A99...",
            "..9A999999A99...",
            "..9AAAAAAAAA9...",
            "..9A999999A99...",
            "..9A999B99A99...",
            "..9A999B99A99...",
            "..9A999999A99...",
            "..9AAAAAAAAA9...",
            "..9A999999A99...",
            "..99999999999...",
            "................"
        ],
        palette: { '9': '#226644', 'A': '#44aa66', 'B': '#44ffaa' }
    },
    ghost: {
        pixels: [
            "................",
            "....GGGGGGGG....",
            "...GGGGGGGGGG...",
            "..GGGGGGGGGGGG..",
            "..GGWWGGGGWWGG..",
            "..GGW0GGGGW0GG..",
            "..GGGGGGGGGGGG..",
            "..GGGGGGGGGGGG..",
            "..GGGGGGGGGGGG..",
            "..GGGGGGGGGGGG..",
            "..GGGGGGGGGGGG..",
            "..GGGGGGGGGGGG..",
            "..GG.GG..GG.GG..",
            "..G...G..G...G..",
            "................",
            "................"
        ],
        palette_hunter:   { 'G': '#ff4444', 'W': '#ffffff', '0': '#000000' },
        palette_patroller: { 'G': '#4488ff', 'W': '#ffffff', '0': '#000000' },
        palette_ambusher:  { 'G': '#9944ff', 'W': '#ffffff', '0': '#000000' }
    }
};

function drawPixelSprite(ctx, sprite, x, y, size) {
    const grid = sprite.pixels;
    const ps = size / 16;
    for (let row = 0; row < grid.length; row++) {
        for (let col = 0; col < grid[row].length; col++) {
            const ch = grid[row][col];
            if (ch === '.') continue;
            const color = sprite.palette[ch];
            if (!color) continue;
            ctx.fillStyle = color;
            ctx.fillRect(
                Math.floor(x + col * ps),
                Math.floor(y + row * ps),
                Math.ceil(ps),
                Math.ceil(ps)
            );
        }
    }
}

// ====== PIXEL STARS ON START SCREEN ======
function createPixelStars() {
    const container = document.getElementById('pixelStars');
    if (!container) return;
    container.innerHTML = '';
    for (let i = 0; i < 60; i++) {
        const star = document.createElement('div');
        star.className = 'pixel-star';
        const s = (Math.random() > 0.7 ? 3 : 2);
        star.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;--delay:${Math.random() * 4}s;--duration:${2 + Math.random() * 3}s;`;
        container.appendChild(star);
    }
}

function drawPreviewCat() {
    const c = document.getElementById('previewCanvas');
    if (!c) return;
    const cx = c.getContext('2d');
    cx.clearRect(0, 0, 64, 64);
    drawPixelSprite(cx, SPRITES.cat, 0, 0, 64);
}

function drawWinCat() {
    const c = document.getElementById('winCatCanvas');
    if (!c) return;
    const cx = c.getContext('2d');
    cx.clearRect(0, 0, 64, 64);
    drawPixelSprite(cx, SPRITES.cat, 0, 0, 64);
}

// ====== GAME STATE ======
let mazeSize = 11;
let level = 1;
let lives = 3;
let ghosts = [];
let isInvincible = false;
let tileMap = [];
let mapW = 0, mapH = 0;
let tileSize = 0;
let player = { x: 0, y: 0 };
let hasKey = false;
let steps = 0;
let timerStart = 0;
let timerInterval = null;
let keyPos = { x: 0, y: 0 };
let doorPos = { x: 0, y: 0 };
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let lightRadius = 4.5;
let lightFlicker = 0;
let particles = [];
let camera = { x: 0, y: 0 };
let animFrame = null;
let playerVisual = { x: 0, y: 0 };
let audioCtx = null;
let playerDir = 1;
let walkFrame = 0;
let walkTimer = 0;

// ====== A* PATHFINDING ======
function heuristic(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }

function findPath(sx, sy, tx, ty) {
    if (sx === tx && sy === ty) return [];
    if (tileMap[ty] && tileMap[ty][tx] === 1) {
        for (let [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]) {
            let nx=tx+dx, ny=ty+dy;
            if (ny>=0 && ny<mapH && nx>=0 && nx<mapW && tileMap[ny][nx]===0) { tx=nx; ty=ny; break; }
        }
    }
    let open = [{x:sx,y:sy,g:0,f:heuristic({x:sx,y:sy},{x:tx,y:ty}),p:null}];
    let closed = new Set();
    while (open.length > 0) {
        open.sort((a,b) => a.f - b.f);
        let c = open.shift();
        let h = c.x+','+c.y;
        if (closed.has(h)) continue;
        closed.add(h);
        if (c.x===tx && c.y===ty) {
            let path=[], t=c; while(t.p){path.push({x:t.x,y:t.y}); t=t.p;} return path.reverse();
        }
        for (let [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]) {
            let nx=c.x+dx, ny=c.y+dy;
            if (nx>=0 && nx<mapW && ny>=0 && ny<mapH && tileMap[ny][nx]===0 && !closed.has(nx+','+ny)) {
                open.push({x:nx,y:ny,g:c.g+1,f:c.g+1+heuristic({x:nx,y:ny},{x:tx,y:ty}),p:c});
            }
        }
    }
    return [];
}

// ====== GHOST AI CLASS ======
class Ghost {
    constructor(x, y, type) {
        this.x = x; this.y = y;
        this.vx = x * tileSize + tileSize/2;
        this.vy = y * tileSize + tileSize/2;
        this.type = type;
        this.delay = Math.max(250, 700 - level * 40);
        this.lastMove = Date.now();
        this.path = [];
        this.patrol = null;
    }
    update() {
        this.vx += (this.x*tileSize+tileSize/2 - this.vx)*0.15;
        this.vy += (this.y*tileSize+tileSize/2 - this.vy)*0.15;
        if (!isInvincible && this.x===player.x && this.y===player.y) catchPlayer();
        if (Date.now()-this.lastMove < this.delay) return;
        this.lastMove = Date.now();
        if (this.type==='hunter') {
            this.path = findPath(this.x,this.y,player.x,player.y);
        } else if (this.type==='ambusher') {
            let tx=player.x+(playerDir===1?3:-3), ty=player.y;
            tx=Math.max(1,Math.min(mapW-2,tx));
            this.path = findPath(this.x,this.y,tx,ty);
            if (!this.path.length) this.path = findPath(this.x,this.y,player.x,player.y);
        } else {
            let dist = Math.abs(this.x-player.x)+Math.abs(this.y-player.y);
            if (dist < 6) {
                this.path = findPath(this.x,this.y,player.x,player.y);
            } else {
                if (!this.patrol||(this.x===this.patrol.x&&this.y===this.patrol.y)) {
                    let rx,ry; do { rx=1+Math.floor(Math.random()*(mapW-2)); ry=1+Math.floor(Math.random()*(mapH-2)); } while(tileMap[ry][rx]===1);
                    this.patrol={x:rx,y:ry};
                }
                this.path = findPath(this.x,this.y,this.patrol.x,this.patrol.y);
            }
        }
        if (this.path.length>0) {
            let n=this.path[0]; this.x=n.x; this.y=n.y;
            if (!isInvincible && this.x===player.x && this.y===player.y) catchPlayer();
        }
    }
    render(c) {
        c.save(); c.translate(this.vx, this.vy);
        let bob = Math.sin(Date.now()*0.005+this.x)*2;
        let pal = SPRITES.ghost['palette_'+this.type];
        if (this.x>player.x) c.scale(-1,1);
        drawPixelSprite(c, {pixels:SPRITES.ghost.pixels,palette:pal}, -tileSize/2, -tileSize/2+bob, tileSize);
        c.globalCompositeOperation='lighter';
        let col = this.type==='hunter'?'rgba(255,68,68,0.2)':this.type==='patroller'?'rgba(68,136,255,0.2)':'rgba(153,68,255,0.2)';
        let r=tileSize*1.5, g=c.createRadialGradient(0,0,0,0,0,r);
        g.addColorStop(0,col); g.addColorStop(1,'transparent');
        c.fillStyle=g; c.fillRect(-r,-r,r*2,r*2);
        c.restore();
    }
}

// ====== DIFFICULTY ======
function setDifficulty(btn, size) {
    document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    mazeSize = size;
}

// ====== AUDIO ======
function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playSound(type) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    switch (type) {
        case 'step':
            osc.type = 'square';
            osc.frequency.setValueAtTime(180 + Math.random() * 60, now);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.start(now); osc.stop(now + 0.06);
            break;
        case 'key':
            osc.type = 'square';
            osc.frequency.setValueAtTime(523, now);
            osc.frequency.setValueAtTime(659, now + 0.08);
            osc.frequency.setValueAtTime(784, now + 0.16);
            osc.frequency.setValueAtTime(1047, now + 0.24);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            osc.start(now); osc.stop(now + 0.4);
            break;
        case 'door':
            osc.type = 'square';
            osc.frequency.setValueAtTime(150, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now); osc.stop(now + 0.12);
            break;
        case 'win':
            osc.type = 'square';
            [523, 659, 784, 1047, 1318].forEach((f, i) => osc.frequency.setValueAtTime(f, now + i * 0.12));
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
            osc.start(now); osc.stop(now + 0.7);
            break;
        case 'wall':
            osc.type = 'square';
            osc.frequency.setValueAtTime(80, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
            osc.start(now); osc.stop(now + 0.04);
            break;
    }
}

// ====== GAME INIT ======
function startGame() {
    initAudio();
    level = 1;
    steps = 0;
    lives = 3;
    showScreen('gameScreen');
    initLevel();
}

function restartGame() {
    if (timerInterval) clearInterval(timerInterval);
    if (animFrame) cancelAnimationFrame(animFrame);
    showScreen('startScreen');
}

function nextLevel() {
    level++;
    lightRadius = Math.max(2.5, 4.5 - level * 0.2);
    initLevel();
    showScreen('gameScreen');
}

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'winScreen') drawWinCat();
}

function initLevel() {
    resizeCanvas();
    const gen = new MazeGenerator(mazeSize, mazeSize);
    gen.generate();
    tileMap = gen.toTileMap();
    mapW = tileMap[0].length;
    mapH = tileMap.length;
    tileSize = Math.floor(Math.min(canvas.width, canvas.height) / (lightRadius * 4));
    tileSize = Math.max(16, Math.min(tileSize, 40));
    player.x = 1; player.y = 1;
    playerVisual.x = player.x * tileSize + tileSize / 2;
    playerVisual.y = player.y * tileSize + tileSize / 2;
    placeItems();
    hasKey = false; steps = 0; particles = []; ghosts = [];
    spawnGhosts();
    updateHUD(); startTimer();
    if (animFrame) cancelAnimationFrame(animFrame);
    gameLoop();
}

function spawnGhosts() {
    let num = Math.min(6, 1 + Math.floor((level - 1) / 2));
    if (level === 1) num = 1;
    const types = ['patroller','hunter','ambusher'];
    for (let i = 0; i < num; i++) {
        let gx, gy;
        do {
            gx = 1 + Math.floor(Math.random()*(mapW-2));
            gy = 1 + Math.floor(Math.random()*(mapH-2));
        } while (tileMap[gy][gx]===1 || (Math.abs(gx-player.x)+Math.abs(gy-player.y)<8));
        let type = 'patroller';
        if (level>=2 && i===0) type = 'hunter';
        else if (level>=3 && i===1) type = 'ambusher';
        else type = types[Math.floor(Math.random()*types.length)];
        ghosts.push(new Ghost(gx, gy, type));
    }
}

function placeItems() {
    const openCells = [];
    for (let y = 1; y < mapH - 1; y++) {
        for (let x = 1; x < mapW - 1; x++) {
            if (tileMap[y][x] === 0 && !(x === 1 && y === 1)) {
                openCells.push({ x, y, dist: Math.abs(x - 1) + Math.abs(y - 1) });
            }
        }
    }
    openCells.sort((a, b) => b.dist - a.dist);
    const far = openCells.slice(0, Math.max(5, Math.floor(openCells.length * 0.2)));
    const kc = far[Math.floor(Math.random() * far.length)];
    keyPos.x = kc.x; keyPos.y = kc.y;
    const dc = far.filter(c => c.x !== keyPos.x || c.y !== keyPos.y);
    const d = dc.length > 0 ? dc[Math.floor(Math.random() * dc.length)] : openCells[Math.floor(Math.random() * openCells.length)];
    doorPos.x = d.x; doorPos.y = d.y;
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
    if (document.getElementById('gameScreen').classList.contains('active')) resizeCanvas();
});

// ====== TIMER ======
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerStart = Date.now();
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const e = Math.floor((Date.now() - timerStart) / 1000);
    document.getElementById('timer').textContent = `${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`;
}

function getTimeString() {
    const e = Math.floor((Date.now() - timerStart) / 1000);
    return `${String(Math.floor(e / 60)).padStart(2, '0')}:${String(e % 60).padStart(2, '0')}`;
}

// ====== HUD ======
function updateHUD() {
    document.getElementById('levelNum').textContent = level;
    document.getElementById('steps').textContent = steps;
    const le = document.getElementById('livesNum');
    if (le) le.textContent = lives;
    const ks = document.getElementById('keyStatus');
    const ki = document.getElementById('keyIcon');
    const kt = document.getElementById('keyText');
    if (hasKey) { ks.classList.add('has-key'); ki.textContent = '★'; kt.textContent = 'Có chìa!'; }
    else { ks.classList.remove('has-key'); ki.textContent = '✖'; kt.textContent = 'Chưa có chìa'; }
}

function showMessage(text, duration = 2000) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), duration);
}

// ====== INPUT ======
document.addEventListener('keydown', (e) => {
    if (!document.getElementById('gameScreen').classList.contains('active')) return;
    switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': e.preventDefault(); movePlayer(0, -1); break;
        case 'ArrowDown': case 's': case 'S': e.preventDefault(); movePlayer(0, 1); break;
        case 'ArrowLeft': case 'a': case 'A': e.preventDefault(); movePlayer(-1, 0); break;
        case 'ArrowRight': case 'd': case 'D': e.preventDefault(); movePlayer(1, 0); break;
    }
});

function mobileMove(dir) {
    if (!document.getElementById('gameScreen').classList.contains('active')) return;
    switch (dir) {
        case 'up': movePlayer(0, -1); break;
        case 'down': movePlayer(0, 1); break;
        case 'left': movePlayer(-1, 0); break;
        case 'right': movePlayer(1, 0); break;
    }
}

function movePlayer(dx, dy) {
    if (isInvincible) return;
    const nx = player.x + dx, ny = player.y + dy;
    if (nx < 0 || nx >= mapW || ny < 0 || ny >= mapH) { playSound('wall'); return; }
    if (tileMap[ny][nx] === 1) { playSound('wall'); return; }
    if (dx !== 0) playerDir = dx > 0 ? 1 : -1;
    player.x = nx; player.y = ny; steps++;
    walkFrame = (walkFrame + 1) % 4;
    playSound('step');
    spawnParticles(playerVisual.x, playerVisual.y, 3);
    for (let g of ghosts) {
        if (g.x === player.x && g.y === player.y) { catchPlayer(); return; }
    }
    if (!hasKey && player.x === keyPos.x && player.y === keyPos.y) {
        hasKey = true; playSound('key');
        showMessage('★ Tìm thấy chìa khóa!');
        spawnParticles(playerVisual.x, playerVisual.y, 15);
    }
    if (player.x === doorPos.x && player.y === doorPos.y) {
        if (hasKey) { playSound('win'); winLevel(); }
        else { playSound('door'); showMessage('✖ Cần chìa khóa!'); }
    }
    updateHUD();
}

function catchPlayer() {
    if (isInvincible) return;
    lives--;
    updateHUD();
    // Red flash
    let flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:rgba(255,68,102,0.5);pointer-events:none;z-index:100;animation:flashOut 0.5s forwards;';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 500);
    // Sound
    if (audioCtx) {
        let osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.type='square'; osc.frequency.setValueAtTime(100,audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(40,audioCtx.currentTime+0.3);
        gain.gain.setValueAtTime(0.15,audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+0.3);
        osc.start(); osc.stop(audioCtx.currentTime+0.3);
    }
    if (lives <= 0) {
        gameOver(); return;
    }
    showMessage('💀 Bị bắt! Mất 1 mạng!', 2000);
    isInvincible = true;
    player.x = 1; player.y = 1;
    playerVisual.x = player.x*tileSize+tileSize/2;
    playerVisual.y = player.y*tileSize+tileSize/2;
    ghosts.forEach(g => {
        let gx, gy;
        do { gx=1+Math.floor(Math.random()*(mapW-2)); gy=1+Math.floor(Math.random()*(mapH-2)); }
        while (tileMap[gy][gx]===1 || (Math.abs(gx-player.x)+Math.abs(gy-player.y)<8));
        g.x=gx; g.y=gy; g.vx=gx*tileSize+tileSize/2; g.vy=gy*tileSize+tileSize/2; g.path=[]; g.patrol=null;
    });
    setTimeout(() => { isInvincible = false; }, 2000);
}

function gameOver() {
    if (timerInterval) clearInterval(timerInterval);
    if (animFrame) cancelAnimationFrame(animFrame);
    let el = document.getElementById('gameOverLevel');
    if (el) el.textContent = level;
    showScreen('gameOverScreen');
}

function winLevel() {
    if (timerInterval) clearInterval(timerInterval);
    document.getElementById('winLevel').textContent = level;
    document.getElementById('winTime').textContent = getTimeString();
    document.getElementById('winSteps').textContent = steps;
    setTimeout(() => showScreen('winScreen'), 300);
}

// ====== PARTICLES ======
function spawnParticles(x, y, count) {
    for (let i = 0; i < count; i++) {
        const colors = ['#ffcc00', '#ff9944', '#ff44aa', '#9944ff', '#44ffaa'];
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * 2.5,
            vy: (Math.random() - 0.5) * 2.5 - 1,
            life: 1,
            decay: 0.02 + Math.random() * 0.03,
            size: 2 + Math.floor(Math.random() * 2),
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.vy -= 0.03; p.life -= p.decay;
        if (p.life <= 0) particles.splice(i, 1);
    }
}

// ====== RENDER ======
function gameLoop() {
    update(); render();
    animFrame = requestAnimationFrame(gameLoop);
}

function update() {
    const tx = player.x * tileSize + tileSize / 2;
    const ty = player.y * tileSize + tileSize / 2;
    playerVisual.x += (tx - playerVisual.x) * 0.25;
    playerVisual.y += (ty - playerVisual.y) * 0.25;
    camera.x = playerVisual.x - canvas.width / 2;
    camera.y = playerVisual.y - canvas.height / 2;
    lightFlicker = Math.sin(Date.now() * 0.01) * 0.15 + Math.sin(Date.now() * 0.023) * 0.1;
    updateParticles();
    ghosts.forEach(g => g.update());
}

// Pixel-art wall pattern colors
const wallColors = ['#1a1a2e', '#16213e', '#1a1a35', '#0f0f23'];
const floorColors = ['#0d0d15', '#0e0e18', '#0c0c14'];

function render() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    const cLR = (lightRadius + lightFlicker) * tileSize;
    const sC = Math.max(0, Math.floor(camera.x / tileSize) - 1);
    const eC = Math.min(mapW, Math.ceil((camera.x + canvas.width) / tileSize) + 1);
    const sR = Math.max(0, Math.floor(camera.y / tileSize) - 1);
    const eR = Math.min(mapH, Math.ceil((camera.y + canvas.height) / tileSize) + 1);

    for (let y = sR; y < eR; y++) {
        for (let x = sC; x < eC; x++) {
            const px = x * tileSize, py = y * tileSize;
            const cx = px + tileSize / 2, cy = py + tileSize / 2;
            const dist = Math.sqrt((cx - playerVisual.x) ** 2 + (cy - playerVisual.y) ** 2);
            if (dist > cLR + tileSize) continue;
            const brightness = Math.max(0, 1 - dist / cLR);
            const alpha = brightness * brightness;
            if (alpha < 0.01) continue;

            if (tileMap[y][x] === 1) {
                // Pixel wall
                const ci = (x * 7 + y * 13) % wallColors.length;
                ctx.fillStyle = wallColors[ci];
                ctx.globalAlpha = alpha + 0.3;
                ctx.fillRect(px, py, tileSize, tileSize);
                // Pixel brick lines
                if (alpha > 0.15) {
                    ctx.fillStyle = `rgba(80, 60, 120, ${alpha * 0.4})`;
                    ctx.fillRect(px, py, tileSize, 1);
                    ctx.fillRect(px, py + Math.floor(tileSize / 2), tileSize, 1);
                    const off = (y % 2 === 0) ? Math.floor(tileSize / 3) : Math.floor(tileSize * 2 / 3);
                    ctx.fillRect(px + off, py, 1, Math.floor(tileSize / 2));
                    ctx.fillRect(px + Math.floor(tileSize / 2), py + Math.floor(tileSize / 2), 1, Math.ceil(tileSize / 2));
                }
                // Top highlight
                if (alpha > 0.2) {
                    ctx.fillStyle = `rgba(120, 80, 180, ${alpha * 0.2})`;
                    ctx.fillRect(px, py, tileSize, 2);
                }
                ctx.globalAlpha = 1;
            } else {
                // Pixel floor
                const fi = (x * 3 + y * 5) % floorColors.length;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = floorColors[fi];
                ctx.fillRect(px, py, tileSize, tileSize);
                // Floor dots
                if (alpha > 0.25 && ((x + y) % 4 === 0)) {
                    ctx.fillStyle = `rgba(60, 40, 90, ${alpha * 0.5})`;
                    ctx.fillRect(px + Math.floor(tileSize / 2), py + Math.floor(tileSize / 2), 2, 2);
                }
                ctx.globalAlpha = 1;
            }
        }
    }

    // Draw key
    if (!hasKey) {
        const kx = keyPos.x * tileSize, ky = keyPos.y * tileSize;
        const kcx = kx + tileSize / 2, kcy = ky + tileSize / 2;
        const kD = Math.sqrt((kcx - playerVisual.x) ** 2 + (kcy - playerVisual.y) ** 2);
        if (kD < cLR) {
            const kA = Math.max(0, 1 - kD / cLR);
            // Glow
            ctx.globalAlpha = kA * 0.3;
            ctx.fillStyle = '#ffdd44';
            const gs = tileSize * 1.5;
            ctx.fillRect(kcx - gs / 2, kcy - gs / 2, gs, gs);
            ctx.globalAlpha = kA;
            const bob = Math.sin(Date.now() * 0.004) * 2;
            drawPixelSprite(ctx, SPRITES.key, kx, ky + bob, tileSize);
            ctx.globalAlpha = 1;
        }
    }

    // Draw door
    {
        const dx = doorPos.x * tileSize, dy = doorPos.y * tileSize;
        const dcx = dx + tileSize / 2, dcy = dy + tileSize / 2;
        const dD = Math.sqrt((dcx - playerVisual.x) ** 2 + (dcy - playerVisual.y) ** 2);
        if (dD < cLR) {
            const dA = Math.max(0, 1 - dD / cLR);
            ctx.globalAlpha = dA * 0.25;
            ctx.fillStyle = hasKey ? '#44ffaa' : '#ff4466';
            const gs = tileSize * 1.5;
            ctx.fillRect(dcx - gs / 2, dcy - gs / 2, gs, gs);
            ctx.globalAlpha = dA;
            drawPixelSprite(ctx, hasKey ? SPRITES.door_open : SPRITES.door_locked, dx, dy, tileSize);
            ctx.globalAlpha = 1;
        }
    }

    // Draw player (pixel cat)
    {
        const glR = cLR;
        const glow = ctx.createRadialGradient(playerVisual.x, playerVisual.y, 0, playerVisual.x, playerVisual.y, glR);
        glow.addColorStop(0, 'rgba(153, 68, 255, 0.1)');
        glow.addColorStop(0.3, 'rgba(255, 150, 50, 0.06)');
        glow.addColorStop(0.7, 'rgba(153, 68, 255, 0.02)');
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(playerVisual.x, playerVisual.y, glR, 0, Math.PI * 2);
        ctx.fill();

        // Inner glow
        const ig = ctx.createRadialGradient(playerVisual.x, playerVisual.y - 2, 0, playerVisual.x, playerVisual.y, tileSize * 1.5);
        ig.addColorStop(0, 'rgba(255, 200, 80, 0.2)');
        ig.addColorStop(0.5, 'rgba(153, 68, 255, 0.06)');
        ig.addColorStop(1, 'transparent');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.arc(playerVisual.x, playerVisual.y, tileSize * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Draw cat sprite
        ctx.save();
        ctx.translate(playerVisual.x, playerVisual.y);
        if (playerDir === -1) ctx.scale(-1, 1);
        const bobY = Math.sin(Date.now() * 0.005) * 1.5;
        drawPixelSprite(ctx, SPRITES.cat, -tileSize / 2, -tileSize / 2 + bobY, tileSize);
        ctx.restore();
    }

    // Draw ghosts
    ghosts.forEach(g => {
        const gd = Math.sqrt((g.vx-playerVisual.x)**2+(g.vy-playerVisual.y)**2);
        if (gd < cLR+tileSize) {
            ctx.globalAlpha = isInvincible ? 0.3 : 1;
            g.render(ctx);
            ctx.globalAlpha = 1;
        }
    });

    // Draw particles (pixel squares)
    for (const p of particles) {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    drawDarknessOverlay(cLR);
}

function drawDarknessOverlay(lightR) {
    const px = playerVisual.x - camera.x;
    const py = playerVisual.y - camera.y;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-in';
    const grad = ctx.createRadialGradient(px, py, 0, px, py, lightR);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.8)');
    grad.addColorStop(0.85, 'rgba(255,255,255,0.2)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
}

// ====== TOUCH SWIPE ======
let touchStartX = 0, touchStartY = 0;
canvas.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; touchStartX = t.clientX; touchStartY = t.clientY;
}, { passive: true });
canvas.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX, dy = t.clientY - touchStartY;
    if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;
    if (Math.abs(dx) > Math.abs(dy)) movePlayer(dx > 0 ? 1 : -1, 0);
    else movePlayer(0, dy > 0 ? 1 : -1);
}, { passive: true });

// ====== INIT STARS & PREVIEW ======
window.addEventListener('DOMContentLoaded', () => {
    createPixelStars();
    drawPreviewCat();
});
