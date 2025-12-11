//--------------------------------------------------
//  設定
//--------------------------------------------------
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// 重力と摩擦
const GRAVITY = 1800;
const FRICTION = 0.85;

// キー入力
const keys = {};
addEventListener("keydown", (e) => (keys[e.code] = true));
addEventListener("keyup", (e) => (keys[e.code] = false));

addEventListener("keydown", (e) => {
  if (e.code === "Space" && gameOver) restartGame();
});

//--------------------------------------------------
// キャラクタークラス
//--------------------------------------------------
class Character {
  constructor(x, y, controls, color) {
    this.x = x;
    this.y = y;
    this.w = 40;
    this.h = 50;
    this.vx = 0;
    this.vy = 0;
    this.speed = 500;
    this.jumpPower = -800;
    this.isGrounded = false;

    this.color = color;

    this.controls = controls;

    this.hp = 3;
    this.isDead = false;
  }

  update(dt) {
    if (this.isDead) return;

    // 横移動
    if (keys[this.controls.left]) this.vx = -this.speed;
    else if (keys[this.controls.right]) this.vx = this.speed;
    else if (this.isGrounded) this.vx *= FRICTION;

    // ジャンプ
    if (keys[this.controls.jump] && this.isGrounded) {
      this.vy = this.jumpPower;
      this.isGrounded = false;
    }

    // 重力
    this.vy += GRAVITY * dt;

    // 位置更新
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // 地面との衝突
    if (this.y + this.h > FLOOR_Y) {
      this.y = FLOOR_Y - this.h;
      this.vy = 0;
      this.isGrounded = true;
    }

    // 画面外は移動禁止
    if (this.x < 0) this.x = 0;
    if (this.x + this.w > canvas.width) this.x = canvas.width - this.w;
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // HPバー
    ctx.fillStyle = "red";
    ctx.fillRect(this.x, this.y - 10, (this.hp / 3) * this.w, 6);
  }
}

//--------------------------------------------------
// プレイヤー初期化
//--------------------------------------------------
let FLOOR_Y = 420;

let mario, goomba;
let gameOver = false;

function createCharacters() {
  mario = new Character(200, 100,
    { left: "KeyA", right: "KeyD", jump: "KeyW" },
    "#ff4444"
  );

  goomba = new Character(400, 100,
    { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp" },
    "#996600"
  );
}

createCharacters();

//--------------------------------------------------
// キャラ衝突（すり抜け防止）
//--------------------------------------------------
function collideCharacters(a, b) {
  if (a.isDead || b.isDead) return;

  const ax = a.x;
  const ay = a.y;
  const bx = b.x;
  const by = b.y;

  if (
    ax < bx + b.w &&
    ax + a.w > bx &&
    ay < by + b.h &&
    ay + a.h > by
  ) {
    const overlapLeft = (ax + a.w) - bx;
    const overlapRight = (bx + b.w) - ax;

    // 横方向押し返し
    if (overlapLeft < overlapRight) {
      a.x -= overlapLeft / 2;
      b.x += overlapLeft / 2;
    } else {
      a.x += overlapRight / 2;
      b.x -= overlapRight / 2;
    }

    // 上から踏んだか判定
    if (a.vy > 0 && a.y + a.h - b.y < 20) {
      stomp(a, b);
    } else if (b.vy > 0 && b.y + b.h - a.y < 20) {
      stomp(b, a);
    }
  }
}

//--------------------------------------------------
// 踏んだときの処理
//--------------------------------------------------
function stomp(attacker, victim) {
  if (victim.isDead) return;

  victim.hp--;
  attacker.vy = -600; // バウンド

  if (victim.hp <= 0) {
    victim.isDead = true;
    gameOver = true;
  }
}

//--------------------------------------------------
// リスタート
//--------------------------------------------------
function restartGame() {
  createCharacters();
  gameOver = false;
}

//--------------------------------------------------
// メインループ
//--------------------------------------------------
let last = performance.now();

function loop(now) {
  const dt = (now - last) / 1000;
  last = now;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 地面
  ctx.fillStyle = "#444";
  ctx.fillRect(0, FLOOR_Y, canvas.width, 80);

  // 更新
  mario.update(dt);
  goomba.update(dt);

  // キャラ衝突
  collideCharacters(mario, goomba);

  // 描画
  mario.draw();
  goomba.draw();

  if (gameOver) {
    ctx.fillStyle = "yellow";
    ctx.font = "40px sans-serif";
    ctx.fillText("GAME OVER - Press SPACE", 120, 150);
  }

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
