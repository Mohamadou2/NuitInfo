// game.js
(() => {
  // éléments
  const canvas = document.getElementById('gameCanvas');
  if(!canvas) return; // page qui n'a pas le canvas
  const ctx = canvas.getContext('2d');

  // HUD
  const scoreEl = document.getElementById('score');
  const healthEl = document.getElementById('health');
  const timerEl = document.getElementById('timer');
  const endScreen = document.getElementById('endScreen');
  const finalScoreText = document.getElementById('finalScoreText');
  const saveBtn = document.getElementById('saveScoreBtn');
  const playerNameInput = document.getElementById('playerName');

  // dimensions
  const W = canvas.width;
  const H = canvas.height;

  // joueur
  const player = {
    x: W / 2,
    y: H - 60,
    radius: 14,
    angle: -Math.PI/2,
    health: 100,
  };

  // game state
  let score = 0;
  let bullets = []; // tirs joueur
  let enemies = [];
  let enemyBullets = [];
  let particles = []; // explosion particles
  let lastEnemySpawn = 0;
  let enemySpawnInterval = 1400; // ms
  let lastTime = performance.now();
  let gameTime = 60; // secondes
  let remaining = gameTime;
  let running = true;

  // player aiming follow mouse
  let mouse = { x: player.x, y: player.y - 100, down: false };

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', (e) => {
    mouse.down = true;
    shootPlayer(); // tir immédiat
  });
  window.addEventListener('mouseup', ()=> mouse.down = false);

  // helper: normalize
  function norm(x,y) {
    const len = Math.hypot(x,y) || 1;
    return { x: x/len, y: y/len };
  }

  // player shoot
  function shootPlayer() {
    if(!running) return;
    const dir = norm(mouse.x - player.x, mouse.y - player.y);
    bullets.push({
      x: player.x + dir.x*20,
      y: player.y + dir.y*20,
      vx: dir.x * 8,
      vy: dir.y * 8,
      r: 4,
      life: 2000, ts: performance.now()
    });
  }

  // spawn enemy
  function spawnEnemy() {
    // spawn position top or sides
    const side = Math.random();
    let x = Math.random()*(W-60)+30;
    let y = 30;
    if(side > 0.85) { // left or right
      if(Math.random() > 0.5) { x = 20; y = Math.random()*(H/2) + 30; }
      else { x = W-20; y = Math.random()*(H/2) + 30; }
    }
    enemies.push({
      x, y,
      vx: (Math.random()-0.5)*1.2,
      vy: Math.random()*0.7 + 0.2,
      r: 18,
      hp: 1 + Math.floor(Math.random()*2),
      lastShot: performance.now() + Math.random()*800
    });
  }

  // enemy shoot toward player
  function enemyShoot(enemy) {
    const d = norm(player.x - enemy.x, player.y - enemy.y);
    enemyBullets.push({
      x: enemy.x + d.x * (enemy.r+8),
      y: enemy.y + d.y * (enemy.r+8),
      vx: d.x * 3.5,
      vy: d.y * 3.5,
      r: 5
    });
  }
  

  // explosion particles
  function explode(x,y,color="#ffcc33"){
    for(let i=0;i<20;i++){
      const ang = Math.random()*Math.PI*2;
      const sp = {
        x,y,
        vx: Math.cos(ang)*(Math.random()*3+1),
        vy: Math.sin(ang)*(Math.random()*3+1),
        life: 800 + Math.random()*600,
        born: performance.now(),
        color
      };
      particles.push(sp);
    }
  }

  // update loop
  function update(dt) {
    if(!running) return;

    // automatic semi-auto fire
    if(mouse.down && Math.random() < 0.25) shootPlayer();

    // spawn enemies
    if(performance.now() - lastEnemySpawn > enemySpawnInterval) {
      spawnEnemy();
      lastEnemySpawn = performance.now();
      if(enemySpawnInterval > 700) enemySpawnInterval *= 0.98; // augmente rythme
    }

    // update bullets
    bullets = bullets.filter(b => performance.now() - b.ts < b.life);
    bullets.forEach(b => { b.x += b.vx; b.y += b.vy; });

    // update enemies
    enemies.forEach(e => {
      e.x += e.vx;
      e.y += e.vy;

      // bounce on walls
      if(e.x < 20 || e.x > W-20) { e.vx *= -1; }
      if(e.y < 20 || e.y > H-120) { e.vy *= -1; }

      // shooting
      if(performance.now() - e.lastShot > 1200 + Math.random()*1200) {
        enemyShoot(e);
        e.lastShot = performance.now();
      }
    });

    // update enemy bullets
    enemyBullets.forEach(b => { b.x += b.vx; b.y += b.vy; });

    // update particles
    particles = particles.filter(p => performance.now() - p.born < p.life);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06; // gravity subtle
    });

    // collisions: bullets vs enemies
    bullets.forEach((b) => {
      enemies.forEach((e) => {
        const dx = b.x - e.x, dy = b.y - e.y;
        if(Math.hypot(dx,dy) < e.r + b.r) {
          // hit
          e.hp -= 1;
          b.ts = 0; // destroy bullet
          // small explosion
          explode(b.x,b.y,"#88ff88");
          score += 10;
        }
      });
    });

    // remove dead enemies
    enemies = enemies.filter(e => {
      if(e.hp <= 0) {
        explode(e.x, e.y, "#ff6644");
        return false;
      }
      return true;
    });

    // collisions: enemy bullets vs player
    enemyBullets.forEach((b) => {
      const dx = b.x - player.x, dy = b.y - player.y;
      if(Math.hypot(dx,dy) < b.r + player.radius) {
        // hit player
        player.health -= 18;
        // negative scoring
        score -= 8;
        // remove bullet by moving offscreen
        b.x = -9999;
        explode(player.x + Math.random()*10-5, player.y + Math.random()*10-5, "#ff4466");
      }
    });

    // cleanup out of bounds
    enemyBullets = enemyBullets.filter(b => b.x > -50 && b.x < W+50 && b.y > -50 && b.y < H+50);
    bullets = bullets.filter(b => b.x > -50 && b.x < W+50 && b.y > -50 && b.y < H+50);

    // clamp score and health
    if(score < 0) score = 0;
    if(player.health <= 0) {
      player.health = 0;
      endGame();
    }

    // update HUD
    scoreEl.innerText = `Score: ${score}`;
    healthEl.innerText = `Vie: ${player.health}`;

    // timer
    remaining -= dt/1000;
    timerEl.innerText = `Temps: ${Math.max(0, Math.floor(remaining))}`;
    if(remaining <= 0) endGame();
  }

  // draw loop
  function draw() {
    // clear
    ctx.clearRect(0,0,W,H);

    // background subtle grid
    ctx.fillStyle = "rgba(0,0,0,0.2)";
    ctx.fillRect(0,0,W,H);

    // draw enemies
    enemies.forEach(e => {
      ctx.save();
      ctx.translate(e.x,e.y);
      // body
      ctx.fillStyle = "#ff5555";
      ctx.beginPath();
      ctx.arc(0,0,e.r,0,Math.PI*2);
      ctx.fill();
      // eye
      ctx.fillStyle = "#222";
      ctx.beginPath();
      ctx.arc( -5, -3, 4,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    });

    // draw enemy bullets
    enemyBullets.forEach(b => {
      ctx.fillStyle = "#ffb3b3";
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
    });

    // draw bullets (player)
    bullets.forEach(b => {
      ctx.fillStyle = "#aaffff";
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
    });

    // draw particles
    particles.forEach(p => {
      const age = (performance.now() - p.born)/p.life;
      ctx.globalAlpha = 1 - age;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x,p.y, 2.5,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    });

    // draw player (animated pistolet)
    // angle towards mouse
    player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    // body
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    // gun body
    ctx.fillStyle = "#00c853";
    ctx.fillRect(-6, -20, 12, 28);
    // barrel
    ctx.fillStyle = "#e8ffef";
    ctx.fillRect(8, -6, 18, 12);
    // muzzle flash if shooting
    if(mouse.down && Math.random() < 0.3) {
      ctx.fillStyle = "#ffd54d";
      ctx.beginPath();
      ctx.moveTo(26, 0);
      ctx.lineTo(34, 6);
      ctx.lineTo(34, -6);
      ctx.fill();
    }
    ctx.restore();

    // crosshair
    ctx.strokeStyle = "#aaffff";
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 10, 0, Math.PI*2);
    ctx.stroke();

    // debug: draw player
    // ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(player.x, player.y, player.radius,0,Math.PI*2); ctx.fill();
  }

  // main loop
  function loop(now) {
    const dt = now - lastTime;
    lastTime = now;
    update(dt);
    draw();
    if(running) requestAnimationFrame(loop);
  }

  function endGame(){
    running = false;
    finalScoreText.innerText = `Score: ${score}`;
    endScreen.classList.remove('hidden');
  }
  
  // save score button
  saveBtn.addEventListener('click', () => {
    const name = (playerNameInput.value || "Anonyme").substring(0,100);
    fetch(API_SAVE, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({name, score})
    }).then(r => r.json()).then(data => {
      if(data.status === 'ok') {
        saveBtn.innerText = "Sauvegardé !";
      } else {
        saveBtn.innerText = "Erreur";
      }
    }).catch(e => { saveBtn.innerText = "Erreur réseau"; });
  });

  // start game
  requestAnimationFrame(loop);
})();
