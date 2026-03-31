/**
 * 【流光旅人】水晶衝突自訂賽看板 V20 - 標題跑版修正版
 */

let playerNames = ["突擊兔邦妮", "Neil", "哈密瓜牛奶", "Soph1a", "西瓜牛奶", "鑢七椋", "奈莎", "吼哩拎醉", "一包黑芝麻", "戰鎖鎖不住", "無糖珍珠奶茶", "Usachi", "本", "楓紅", "武破子"];
let shuffledList = [];
let teams = [[], [], []];
let currentIndex = 0;
let isRolling = false, rollingName = "", timer = 0;

let gamePhase = 0;
let teamScores = [0, 0, 0];
let matches = [
  { t1: 0, t2: 1, winner: -1, score: "" }, { t1: 1, t2: 2, winner: -1, score: "" }, { t1: 2, t2: 0, winner: -1, score: "" },
  { t1: 0, t2: 1, winner: -1, score: "" }, { t1: 1, t2: 2, winner: -1, score: "" }, { t1: 2, t2: 0, winner: -1, score: "" }
];

let finalTeams = [0, 1];
let finalMatches = [{ winner: -1, score: "" }, { winner: -1, score: "" }, { winner: -1, score: "" }];
let finalWinnerIdx = -1;
let activeInput = { type: null, index: -1 };
let warningFlash = 0;

function setup() {
  createCanvas(1000, 950);
  shuffledList = customShuffle([...playerNames]);
  rectMode(CENTER);
}

function draw() {
  background(15, 22, 35);

  // 頂部大標題
  textAlign(CENTER, TOP); fill(255); textSize(30); textStyle(BOLD);
  text("【流光旅人】水晶衝突自訂賽：即時看板系統", width / 2, 25);

  // 隊伍資訊欄
  drawPool("隊伍 A", teams[0], 140, 200, "#2ecc71", teamScores[0]);
  drawPool("隊伍 B", teams[1], 140, 425, "#3498db", teamScores[1]);
  drawPool("隊伍 C", teams[2], 140, 650, "#e74c3c", teamScores[2]);

  // 主要賽程區
  drawMatchSchedule(475, 475);
  drawFinalBracket(820, 375);
  drawPrizePanel(820, 765);

  if (gamePhase === 3) drawVictoryScreen();
  if (isRolling) drawRollingOverlay();
  if (gamePhase === 0 && !isRolling) drawStartButton();

  if (warningFlash > 0) {
    fill(255, 255, 0, warningFlash);
    textSize(20); textStyle(BOLD);
    text("⚠️ 請先填寫比分再選擇勝負", width / 2, height - 120);
    warningFlash -= 5;
  }
}

// --- 介面組件修正 ---

function drawMatchSchedule(x, y) {
  // 背景大框
  fill(255, 5); rect(x, y, 350, 750, 15);

  // 第一階段標題 (與框中心 x 對齊)
  fill(255); textAlign(CENTER, CENTER); textSize(22); textStyle(BOLD);
  text("第一階段：輪戰積分賽", x, y - 340);

  if (currentIndex < 15) return;

  textStyle(NORMAL);
  for (let i = 0; i < 6; i++) {
    let m = matches[i];
    let ty = 170 + (i * 110);
    fill(255, 8); rect(x, ty + 45, 320, 95, 12);
    fill(180); textSize(12); text(`ROUND ${i + 1}`, x, ty + 12);

    let canClick = m.score.trim() !== "";
    drawVirtualBtn(x - 120, ty + 45, 60, 35, ["A 隊", "B 隊", "C 隊"][m.t1], m.winner === m.t1, canClick);
    fill(150); textSize(18); text("VS", x, ty + 45);
    drawVirtualBtn(x + 120, ty + 45, 60, 35, ["A 隊", "B 隊", "C 隊"][m.t2], m.winner === m.t2, canClick);

    let scDisp = m.score === "" ? "點擊填寫比分" : m.score;
    fill(activeInput.type === 'match' && activeInput.index === i ? "#f1c40f" : 100);
    textSize(13); text(scDisp, x, ty + 80);
  }
}

function drawFinalBracket(x, y) {
  // 背景大框
  fill(255, 8);
  stroke(gamePhase >= 2 ? "#f1c40f" : 50);
  strokeWeight(2);
  rect(x, y, 280, 550, 15);
  noStroke();

  // 第二階段標題 (與框中心 x 對齊)
  fill(gamePhase >= 2 ? "#f1c40f" : 100);
  textAlign(CENTER, CENTER); textSize(22); textStyle(BOLD);
  text("第二階段：決賽 (Bo3)", x, y - 240);

  if (gamePhase < 2) return;

  textStyle(NORMAL);
  let tNames = ["A 隊", "B 隊", "C 隊"];
  drawVirtualBtn(x - 80, 180, 80, 35, tNames[finalTeams[0]], true, true);
  fill(255); textSize(14); text("VS", x, 180);
  drawVirtualBtn(x + 80, 180, 80, 35, tNames[finalTeams[1]], true, true);
  fill(255, 150); textSize(11); text("(點擊隊伍名可手動更換)", x, 210);

  let isBo3Done = (finalMatches.filter(m => m.winner === 0).length >= 2 || finalMatches.filter(m => m.winner === 1).length >= 2);
  for (let i = 0; i < 3; i++) {
    let ty = 260 + (i * 110);
    fill(255, 5); rect(x, ty + 40, 250, 100, 10);
    fill(150); text(`Game ${i + 1}`, x, ty + 10);
    let hasScore = finalMatches[i].score.trim() !== "";
    let btnEnabled = (!isBo3Done || finalMatches[i].winner !== -1) && hasScore;
    drawVirtualBtn(x - 80, ty + 40, 60, 35, "WIN", finalMatches[i].winner === 0, btnEnabled);
    drawVirtualBtn(x + 80, ty + 40, 60, 35, "WIN", finalMatches[i].winner === 1, btnEnabled);
    fill(activeInput.type === 'final' && activeInput.index === i ? "#f1c40f" : 100);
    text(finalMatches[i].score === "" ? "填寫比分" : finalMatches[i].score, x, ty + 82);
  }
}

// --- 邏輯功能 (不變) ---

function setWinner(mIdx, tIdx) {
  if (matches[mIdx].score.trim() === "") { warningFlash = 255; return; }
  matches[mIdx].winner = tIdx;
  calculateTotalScores();
  if (matches.every(m => m.winner !== -1)) {
    if (gamePhase === 1) {
      gamePhase = 2;
      let sorted = [0, 1, 2].sort((a, b) => teamScores[b] - teamScores[a]);
      finalTeams = [sorted[0], sorted[1]];
    }
  }
}

function calculateTotalScores() {
  teamScores = [0, 0, 0];
  matches.forEach(m => {
    if (m.winner !== -1) {
      let loser = (m.winner === m.t1) ? m.t2 : m.t1;
      teamScores[m.winner] += 3; teamScores[loser] += 1;
    }
  });
}

function checkBo3Winner(mIdx, winIdx) {
  if (finalMatches[mIdx].score.trim() === "") { warningFlash = 255; return; }
  finalMatches[mIdx].winner = winIdx;
  let t0W = finalMatches.filter(m => m.winner === 0).length;
  let t1W = finalMatches.filter(m => m.winner === 1).length;
  if (t0W >= 2) { finalWinnerIdx = finalTeams[0]; gamePhase = 3; }
  else if (t1W >= 2) { finalWinnerIdx = finalTeams[1]; gamePhase = 3; }
}

function resetFinal() {
  finalMatches = [{ winner: -1, score: "" }, { winner: -1, score: "" }, { winner: -1, score: "" }];
  finalWinnerIdx = -1;
}

function drawPool(name, members, x, y, clr, score) {
  fill(clr); rect(x, y, 220, 45, 8); fill(0, 100); rect(x + 75, y, 55, 30, 5);
  fill(255); textAlign(LEFT, CENTER); textSize(18); textStyle(BOLD); text(name, x - 100, y);
  textAlign(CENTER, CENTER); textSize(16); text("Pts:" + score, x + 75, y);
  fill(255, 10); rect(x, y + 102, 220, 160, 0, 0, 8, 8);
  textStyle(NORMAL);
  for (let i = 0; i < 5; i++) { fill(members[i] ? 255 : 80); textAlign(LEFT); text(`${i + 1}. ${members[i] || "---"}`, x - 95, y + 45 + (i * 28)); }
}

function drawPrizePanel(x, y) {
  fill(255, 5); rect(x, y, 280, 170, 15);
  fill(255); textAlign(LEFT); textSize(18); textStyle(BOLD); text("🎁 獎品清單", x - 120, y - 50);
  textStyle(NORMAL); textSize(14); fill("#f1c40f"); text("🥇 冠軍：坐騎 720 x 5", x - 110, y - 15);
  fill("#bdc3c7"); text("🥈 亞軍：服飾 540 x 5", x - 110, y + 15);
  fill("#cd7f32"); text("🥉 季軍：寵物 150 x 5", x - 110, y + 45);
  if (finalWinnerIdx !== -1) {
    fill(40); rect(x, y - 100, 240, 40, 8);
    fill("#f1c40f"); textAlign(CENTER); text("🏆 查看大賽結果", x, y - 100);
  }
}

function drawVictoryScreen() {
  push(); background(10, 15, 25, 250); textAlign(CENTER, CENTER);
  let tNames = ["隊伍 A", "隊伍 B", "隊伍 C"];
  let runnerUp = finalTeams.find(t => t !== finalWinnerIdx);
  let third = [0, 1, 2].find(t => !finalTeams.includes(t));
  fill("#f1c40f"); textSize(45); textStyle(BOLD); text("🏆 賽事榮耀結算 🏆", width / 2, 60);
  drawRankBox(width / 2, 260, "🥇 冠軍隊伍", tNames[finalWinnerIdx], finalWinnerIdx, "#f1c40f", "商城坐騎 720", true);
  drawRankBox(width / 2 - 260, 600, "🥈 亞軍隊伍", tNames[runnerUp], runnerUp, "#bdc3c7", "商城服飾 540", false);
  drawRankBox(width / 2 + 260, 600, "🥉 季軍隊伍", tNames[third], third, "#cd7f32", "商城寵物 150", false);
  fill(255, 200); textSize(18); textStyle(NORMAL);
  text("✨ 特別感謝公會成員「罐裝五穀米」提供贊助本次活動商城獎品 ✨", width / 2, height - 130);
  let isHoverClose = dist(mouseX, mouseY, width / 2, height - 60) < 60;
  fill(isHoverClose ? "#e74c3c" : 60); rect(width / 2, height - 60, 180, 40, 8);
  fill(255); textSize(16); text("返回看板", width / 2, height - 60);
  pop();
}

function drawRankBox(x, y, rank, tName, tIdx, clr, prize, isWinner) {
  fill(255, 5); stroke(clr); rect(x, y, isWinner ? 540 : 400, isWinner ? 320 : 220, 15); noStroke();
  fill(clr); textSize(isWinner ? 32 : 24); textStyle(BOLD); text(rank + " - " + tName, x, y - (isWinner ? 130 : 80));
  fill(255); textSize(15); textStyle(NORMAL); text("獎品：" + prize, x, y - (isWinner ? 100 : 55));
  fill(200); textSize(14); text(teams[tIdx].join(" 、 "), x, y - (isWinner ? 75 : 30), isWinner ? 500 : 360, 50);
  if (isWinner) {
    fill(clr); textSize(18); textStyle(BOLD); text("— 冠軍之路戰績紀錄 —", x, y);
    let logs = [];
    matches.forEach((m, idx) => { if (m.t1 === tIdx || m.t2 === tIdx) logs.push({ label: `積分 R${idx + 1}`, opp: ["A 隊", "B 隊", "C 隊"][(m.t1 === tIdx) ? m.t2 : m.t1], sc: m.score, win: m.winner === tIdx }); });
    finalMatches.forEach((m, idx) => { if (m.winner !== -1) logs.push({ label: `決賽 G${idx + 1}`, opp: ["A 隊", "B 隊", "C 隊"][finalTeams[(m.winner === 0) ? 1 : 0]], sc: m.score, win: (finalTeams[m.winner] === tIdx) }); });
    textSize(13); textStyle(NORMAL);
    for (let i = 0; i < logs.length; i++) {
      let lx = (i < 4) ? x - 130 : x + 130; let ly = y + 30 + (i % 4) * 22; let l = logs[i];
      fill(l.win ? clr : 150); textAlign(LEFT); text(`${l.label} vs ${l.opp}`, lx - 100, ly);
      textAlign(RIGHT); text(`${l.sc || "0:0"} (${l.win ? '勝' : '敗'})`, lx + 100, ly);
    }
    textAlign(CENTER);
  }
}

function mouseClicked() {
  if (isRolling) return;
  if (gamePhase === 3 && dist(mouseX, mouseY, width / 2, height - 60) < 60) { gamePhase = 2; return; }
  if (finalWinnerIdx !== -1 && mouseX > 700 && mouseX < 940 && mouseY > 645 && mouseY < 685) { gamePhase = 3; return; }
  if (gamePhase === 0 && dist(mouseX, mouseY, width / 2, height / 2) < 100) startRoll();
  if (gamePhase === 1) {
    for (let i = 0; i < 6; i++) {
      let ty = 170 + (i * 110);
      if (dist(mouseX, mouseY, 475 - 120, ty + 45) < 35) setWinner(i, matches[i].t1);
      if (dist(mouseX, mouseY, 475 + 120, ty + 45) < 35) setWinner(i, matches[i].t2);
      if (dist(mouseX, mouseY, 475, ty + 80) < 40) activeInput = { type: 'match', index: i };
    }
  }
  if (gamePhase === 2) {
    if (dist(mouseX, mouseY, 820 - 80, 180) < 40) { finalTeams[0] = (finalTeams[0] + 1) % 3; if (finalTeams[0] === finalTeams[1]) finalTeams[0] = (finalTeams[0] + 1) % 3; resetFinal(); }
    if (dist(mouseX, mouseY, 820 + 80, 180) < 40) { finalTeams[1] = (finalTeams[1] + 1) % 3; if (finalTeams[1] === finalTeams[0]) finalTeams[1] = (finalTeams[1] + 1) % 3; resetFinal(); }
    let isBo3Done = (finalMatches.filter(m => m.winner === 0).length >= 2 || finalMatches.filter(m => m.winner === 1).length >= 2);
    for (let i = 0; i < 3; i++) {
      let ty = 260 + (i * 110);
      if (!isBo3Done) {
        if (dist(mouseX, mouseY, 820 - 80, ty + 40) < 30) checkBo3Winner(i, 0);
        if (dist(mouseX, mouseY, 820 + 80, ty + 40) < 30) checkBo3Winner(i, 1);
      }
      if (dist(mouseX, mouseY, 820, ty + 82) < 40) activeInput = { type: 'final', index: i };
    }
  }
}

function drawVirtualBtn(x, y, w, h, label, isActive, enabled = true) {
  if (!enabled) fill(40, 150); else if (isActive) fill("#f1c40f"); else fill(60);
  rect(x, y, w, h, 8); fill(isActive ? 0 : 255); textAlign(CENTER, CENTER); textSize(16); text(label, x, y);
}

function drawRollingOverlay() {
  fill(0, 230); rect(width / 2, height / 2, width, height);
  fill(255); textSize(40); textStyle(BOLD); text("名單抽選中...", width / 2, height / 2 - 40);
  fill("#e67e22"); textSize(70); text(rollingName, width / 2, height / 2 + 40);
  if (frameCount % 2 === 0) rollingName = playerNames[floor(random(playerNames.length))];
  timer++;
  if (timer > 40) { isRolling = false; timer = 0; teams[currentIndex % 3].push(shuffledList[currentIndex]); currentIndex++; if (currentIndex >= 15) gamePhase = 1; }
}

function keyPressed() {
  if (activeInput.index === -1) return;
  let target = (activeInput.type === 'match') ? matches[activeInput.index] : finalMatches[activeInput.index];
  if (keyCode === BACKSPACE) target.score = target.score.slice(0, -1);
  else if (keyCode === ENTER || keyCode === ESCAPE) activeInput = { type: null, index: -1 };
  else if (key.length === 1) target.score += key;
}

function startRoll() { if (currentIndex < 15 && !isRolling) isRolling = true; }
function customShuffle(a) { for (let i = a.length - 1; i > 0; i--) { let j = floor(random(i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
function drawStartButton() { drawVirtualBtn(width / 2, height / 2, 200, 80, "🎲 開始抽人", false); }