/* ══════════════════════════════════════════════════════════════
   PICAZO — script.js
   Full game state machine with bot simulation, canvas drawing,
   glassmorphism UI interactions, and Skribbl.io-style mechanics.
   ══════════════════════════════════════════════════════════════ */

'use strict';

/* ════════════════════════════════════════════════════════════
   1. CONSTANTS & WORD BANK
   ════════════════════════════════════════════════════════════ */

const WORD_BANK = [
  'apple','banana','mountain','ocean','guitar','bicycle','lighthouse','dragon',
  'umbrella','pyramid','elephant','clock','scissors','rainbow','tornado',
  'telescope','volcano','spaceship','violin','skateboard','jellyfish','cactus',
  'sandwich','tornado','parachute','compass','lantern','microscope','anchor',
  'submarine','penguin','chandelier','fireworks','snowflake','origami',
  'sunflower','hammock','spaghetti','igloo','roller coaster','dinosaur',
  'pirate','trophy','waterfall','library','marshmallow','knight','boomerang',
  'meteor','crystal ball'
];

const AVATARS = [
  '🧑‍🎨','👩‍🎨','🧔','👩‍🦰','🧑‍🚀','👩‍🚀','🧑‍💻','👩‍💻',
  '🧑‍🎤','👩‍🎤','🧑‍🏫','👩‍🏫','🦸','🦸‍♀️','🧙','🧙‍♀️'
];

const COLORS = [
  '#000000','#ffffff','#ef233c','#f72585','#b5179e','#7209b7',
  '#3a0ca3','#4361ee','#4cc9f0','#06d6a0','#ffd166','#f4a261',
  '#e9c46a','#2a9d8f','#264653','#8338ec',
  '#ff9f1c','#cbf3f0','#ffbf69','#457b9d',
  '#a8dadc','#457b9d','#1d3557','#e63946'
];

const BOT_NAMES = [
  'PixelPaul','SketchSara','DoodleDan','ArtisticAmy',
  'BrushBob','ColoringClara','DrawingDave','InkIvy'
];

const BOT_GUESSES_GOOD = [
  'Is it a {word}?','Looks like {word}!','Maybe {word}?',
  'Could be {word}','Hmm {word}?','{word}!!! 🎉'
];
const BOT_CHAT_RANDOM = [
  'This is so fun!','Nice drawing!','lol what is that 😂',
  'I have no idea','Is that a cat?','Getting better!','Go faster!',
  'Love the colors','This game is epic','Almost got it...'
];

/* ════════════════════════════════════════════════════════════
   2. GAME STATE
   ════════════════════════════════════════════════════════════ */

const state = {
  /* player */
  myName: 'You',
  myAvatar: 0,

  /* settings */
  totalRounds: 3,
  maxPlayers: 8,
  drawTime: 100,
  hintsCount: 2,
  customWords: [],

  /* room */
  players: [],        // { id, name, avatar, score, guessed, muted }
  myId: 'player-0',

  /* round */
  round: 1,
  currentDrawerId: null,
  currentWord: '',
  wordBlanks: [],
  hintRevealed: [],
  hintTimers: [],

  /* timers */
  mainTimer: null,
  mainTimerVal: 100,
  wordSelectTimer: null,
  wordSelectVal: 15,
  nextRoundTimer: null,

  /* canvas */
  tool: 'pencil',
  color: '#1a2b3c',
  brushSize: 8,
  isDrawing: false,
  startX: 0, startY: 0,
  snapshot: null,
  undoStack: [],

  /* ui */
  muted: false,
  voteTarget: null,
  voteCount: 0,
  contextTarget: null,
  colorPaletteOpen: false,
  sizePaletteOpen: false,

  /* confetti */
  confettiParticles: [],
  confettiAnim: null,
};

/* ════════════════════════════════════════════════════════════
   3. DOM REFERENCES
   ════════════════════════════════════════════════════════════ */

const $ = id => document.getElementById(id);

const DOM = {
  screenHome:       $('screen-home'),
  screenLobby:      $('screen-lobby'),
  screenGame:       $('screen-game'),
  modalPrivate:     $('modal-private'),
  btnPlayNow:       $('btn-play-now'),
  btnCreateRoom:    $('btn-create-room'),
  btnClosePrivate:  $('modal-close-private'),
  btnGenerateLink:  $('btn-generate-link'),
  btnCopyLink:      $('btn-copy-link'),
  btnStartPrivate:  $('btn-start-private'),
  btnStartLobby:    $('btn-start-lobby'),
  playerNameInput:  $('player-name'),
  avatarDisplay:    $('avatar-display'),
  avatarDots:       $('avatar-dots'),
  btnAvatarPrev:    $('avatar-prev'),
  btnAvatarNext:    $('avatar-next'),
  inviteLinkArea:   $('invite-link-area'),
  inviteLinkText:   $('invite-link-text'),
  lobbyPlayers:     $('lobby-players'),
  lobbyCount:       $('lobby-count'),
  canvas:           $('draw-canvas'),
  ctx:              null, // set after DOMContentLoaded
  timerCircle:      $('timer-circle'),
  timerNum:         $('timer-num'),
  wordDisplay:      $('word-display'),
  wordHintCount:    $('word-hint-count'),
  roundCurrent:     $('round-current'),
  roundTotal:       $('round-total'),
  playerList:       $('player-list'),
  chatMessages:     $('chat-messages'),
  guessInput:       $('guess-input'),
  btnSendGuess:     $('btn-send-guess'),
  btnMute:          $('btn-mute'),
  btnUndo:          $('btn-undo'),
  btnClear:         $('btn-clear'),
  btnColorSwatch:   $('btn-color-swatch'),
  colorPreview:     $('color-preview'),
  colorPalette:     $('color-palette'),
  paletteGrid:      $('palette-grid'),
  customColorInput: $('custom-color-input'),
  customHexInput:   $('custom-hex-input'),
  btnSize:          $('btn-size'),
  sizePopup:        $('size-popup'),
  sizeSlider:       $('size-slider'),
  sizeVal:          $('size-val'),
  sizeDots:         document.querySelectorAll('.size-dot'),
  overlayWordSelect:$('overlay-word-select'),
  wordCards:        $('word-cards'),
  wordTimerCircle:  $('word-timer-circle'),
  wordTimerNum:     $('word-timer-num'),
  overlayRoundEnd:  $('overlay-round-end'),
  revealedWordText: $('revealed-word-text'),
  roundScores:      $('round-scores'),
  nextRoundCountdown:$('next-round-countdown'),
  overlayGameOver:  $('overlay-game-over'),
  podiumContainer:  $('podium-container'),
  btnPlayAgain:     $('btn-play-again'),
  confettiCanvas:   $('confetti-canvas'),
  toastContainer:   $('toast-container'),
  contextMenu:      $('context-menu'),
  ctxPlayerName:    $('ctx-player-name'),
  ctxKick:          $('ctx-kick'),
  ctxMute:          $('ctx-mute'),
  ctxReport:        $('ctx-report'),
  voteKickBanner:   $('vote-kick-banner'),
  voteKickText:     $('vote-kick-text'),
  toolbar:          $('toolbar'),
  rateUp:           $('rate-up'),
  rateDown:         $('rate-down'),
};

/* ════════════════════════════════════════════════════════════
   4. UTILITY FUNCTIONS
   ════════════════════════════════════════════════════════════ */

/** Show a screen by ID */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}

/** Pick N random items from array */
function pickRandom(arr, n = 1) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return n === 1 ? shuffled[0] : shuffled.slice(0, n);
}

/** Levenshtein distance for "close guess" detection */
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({length: m+1}, (_, i) =>
    Array.from({length: n+1}, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[m][n];
}

/** Format word as blanks display */
function wordToBlanks(word, revealed) {
  return word.split('').map((ch, i) =>
    ch === ' ' ? '  '
    : (revealed[i] ? ch : '_')
  ).join(' ');
}

/* ════════════════════════════════════════════════════════════
   5. TOAST NOTIFICATIONS
   ════════════════════════════════════════════════════════════ */

function showToast(message, duration = 2800) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  DOM.toastContainer.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    el.addEventListener('animationend', () => el.remove());
  }, duration);
}

/* ════════════════════════════════════════════════════════════
   6. AVATAR SYSTEM
   ════════════════════════════════════════════════════════════ */

function renderAvatarDots() {
  DOM.avatarDots.innerHTML = '';
  AVATARS.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === state.myAvatar ? ' active' : '');
    DOM.avatarDots.appendChild(dot);
  });
}

function setAvatar(idx) {
  state.myAvatar = (idx + AVATARS.length) % AVATARS.length;
  DOM.avatarDisplay.classList.add('changing');
  setTimeout(() => {
    DOM.avatarDisplay.textContent = AVATARS[state.myAvatar];
    DOM.avatarDisplay.classList.remove('changing');
  }, 180);
  renderAvatarDots();
}

function initAvatarSelector() {
  DOM.avatarDisplay.textContent = AVATARS[0];
  renderAvatarDots();
  DOM.btnAvatarPrev.addEventListener('click', () => setAvatar(state.myAvatar - 1));
  DOM.btnAvatarNext.addEventListener('click', () => setAvatar(state.myAvatar + 1));
}

/* ════════════════════════════════════════════════════════════
   7. HOME SCREEN LOGIC
   ════════════════════════════════════════════════════════════ */

function initHome() {
  // Play Now
  DOM.btnPlayNow.addEventListener('click', () => {
    const name = DOM.playerNameInput.value.trim() || 'Anonymous';
    state.myName = name;
    state.totalRounds = 3;
    state.maxPlayers = 8;
    state.drawTime = 100;
    state.hintsCount = 2;
    enterLobby();
  });

  // Create Private Room
  DOM.btnCreateRoom.addEventListener('click', () => {
    DOM.modalPrivate.classList.remove('hidden');
  });
  DOM.btnClosePrivate.addEventListener('click', () => {
    DOM.modalPrivate.classList.add('hidden');
  });
  DOM.modalPrivate.addEventListener('click', e => {
    if (e.target === DOM.modalPrivate) DOM.modalPrivate.classList.add('hidden');
  });

  // Generate link
  DOM.btnGenerateLink.addEventListener('click', () => {
    state.totalRounds  = parseInt($('opt-rounds').value);
    state.maxPlayers   = parseInt($('opt-players').value);
    state.drawTime     = parseInt($('opt-drawtime').value);
    state.hintsCount   = parseInt($('opt-hints').value);
    state.customWords  = $('opt-custom-words').value
      .split('\n').map(w => w.trim()).filter(Boolean);

    const fakeCode = Math.random().toString(36).substr(2, 8).toUpperCase();
    const link = `https://picazo.io/room/${fakeCode}`;
    DOM.inviteLinkText.textContent = link;
    DOM.inviteLinkArea.classList.remove('hidden');
    DOM.btnStartPrivate.classList.remove('hidden');
  });

  DOM.btnCopyLink.addEventListener('click', () => {
    navigator.clipboard?.writeText(DOM.inviteLinkText.textContent)
      .then(() => showToast('🔗 Link copied to clipboard!'))
      .catch(() => showToast('🔗 Copy this link manually'));
  });

  DOM.btnStartPrivate.addEventListener('click', () => {
    const name = DOM.playerNameInput.value.trim() || 'Anonymous';
    state.myName = name;
    DOM.modalPrivate.classList.add('hidden');
    enterLobby();
  });
}

/* ════════════════════════════════════════════════════════════
   8. LOBBY LOGIC
   ════════════════════════════════════════════════════════════ */

function buildPlayers() {
  // Human player
  state.players = [{
    id: state.myId,
    name: state.myName,
    avatar: state.myAvatar,
    score: 0,
    guessed: false,
    muted: false,
  }];

  // Add bots
  const numBots = Math.min(5, state.maxPlayers - 1);
  const botNames = pickRandom(BOT_NAMES, numBots);
  const botArr = Array.isArray(botNames) ? botNames : [botNames];
  botArr.forEach((name, i) => {
    state.players.push({
      id: `bot-${i}`,
      name,
      avatar: Math.floor(Math.random() * AVATARS.length),
      score: 0,
      guessed: false,
      muted: false,
    });
  });
}

function renderLobbyPlayers() {
  DOM.lobbyPlayers.innerHTML = '';
  state.players.forEach(p => {
    const div = document.createElement('div');
    div.className = 'lobby-player';
    div.innerHTML = `
      <div class="lobby-player-avatar">${AVATARS[p.avatar]}</div>
      <span>${p.name}</span>
    `;
    DOM.lobbyPlayers.appendChild(div);
  });
  DOM.lobbyCount.textContent = `${state.players.length} / ${state.maxPlayers} players`;
}

function enterLobby() {
  buildPlayers();
  renderLobbyPlayers();
  showScreen('screen-lobby');

  // Enable start when >=2 players (always true with bots)
  DOM.btnStartLobby.addEventListener('click', startGame, { once: true });

  // Auto-start countdown
  let t = 5;
  const auto = setInterval(() => {
    t--;
    if (t <= 0) { clearInterval(auto); startGame(); }
  }, 1000);
}

/* ════════════════════════════════════════════════════════════
   9. CANVAS SETUP (HD + DPR + PointerEvents)
   ════════════════════════════════════════════════════════════ */

function setupCanvas() {
  const canvas = DOM.canvas;
  const ctx = canvas.getContext('2d');
  DOM.ctx = ctx;

  function resizeCanvas() {
    const wrap = canvas.parentElement;
    const dpr  = window.devicePixelRatio || 1;
    const w    = wrap.clientWidth;
    const h    = wrap.clientHeight;
    // Store snapshot before resize
    let imgData = null;
    if (canvas.width > 0 && canvas.height > 0) {
      imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }
    canvas.width  = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width  = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);
    if (imgData) {
      // Restore on a temp canvas then draw back
      const tmp = document.createElement('canvas');
      tmp.width  = imgData.width;
      tmp.height = imgData.height;
      tmp.getContext('2d').putImageData(imgData, 0, 0);
      ctx.drawImage(tmp, 0, 0, w, h);
    }
    ctx.lineCap   = 'round';
    ctx.lineJoin  = 'round';
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // ── PointerEvent Drawing ──
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left),
      y: (e.clientY - rect.top),
    };
  }

  function saveUndo() {
    const dpr = window.devicePixelRatio || 1;
    state.undoStack.push(
      DOM.ctx.getImageData(0, 0, canvas.width, canvas.height)
    );
    if (state.undoStack.length > 30) state.undoStack.shift();
  }

  function applyToolSettings() {
    ctx.strokeStyle = state.tool === 'eraser' ? '#ffffff' : state.color;
    ctx.fillStyle   = state.color;
    ctx.lineWidth   = state.tool === 'eraser'
      ? state.brushSize * 3
      : state.brushSize;
  }

  canvas.addEventListener('pointerdown', e => {
    if (!isMyTurn()) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const pos = getPos(e);
    state.isDrawing = true;
    state.startX = pos.x;
    state.startY = pos.y;
    saveUndo();
    state.snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (state.tool === 'fill') {
      floodFill(Math.round(pos.x), Math.round(pos.y), state.color);
      state.isDrawing = false;
      return;
    }
    applyToolSettings();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  });

  canvas.addEventListener('pointermove', e => {
    if (!state.isDrawing || !isMyTurn()) return;
    e.preventDefault();
    const pos = getPos(e);
    applyToolSettings();

    if (state.tool === 'pencil' || state.tool === 'brush' || state.tool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (state.tool === 'line') {
      ctx.putImageData(state.snapshot, 0, 0);
      ctx.beginPath();
      ctx.moveTo(state.startX, state.startY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (state.tool === 'rect') {
      ctx.putImageData(state.snapshot, 0, 0);
      ctx.beginPath();
      ctx.rect(state.startX, state.startY, pos.x - state.startX, pos.y - state.startY);
      ctx.stroke();
    } else if (state.tool === 'circle') {
      ctx.putImageData(state.snapshot, 0, 0);
      const rx = (pos.x - state.startX) / 2;
      const ry = (pos.y - state.startY) / 2;
      ctx.beginPath();
      ctx.ellipse(state.startX + rx, state.startY + ry, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  canvas.addEventListener('pointerup', e => {
    if (!isMyTurn()) return;
    state.isDrawing = false;
    ctx.beginPath(); // reset path
  });
  canvas.addEventListener('pointercancel', () => { state.isDrawing = false; });
}

/* ── FLOOD FILL ALGORITHM ── */
function floodFill(sx, sy, fillColorHex) {
  const canvas = DOM.canvas;
  const ctx    = DOM.ctx;
  const dpr    = window.devicePixelRatio || 1;
  const px     = Math.round(sx * dpr);
  const py     = Math.round(sy * dpr);
  const imgData= ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data   = imgData.data;
  const W      = canvas.width;
  const H      = canvas.height;

  // Parse fill color
  const tmp = document.createElement('canvas');
  tmp.width = tmp.height = 1;
  const t   = tmp.getContext('2d');
  t.fillStyle = fillColorHex;
  t.fillRect(0,0,1,1);
  const [fr,fg,fb] = t.getImageData(0,0,1,1).data;

  function idx(x,y) { return (y * W + x) * 4; }
  const si = idx(px, py);
  const [tr,tg,tb,ta] = [data[si],data[si+1],data[si+2],data[si+3]];
  if (tr===fr && tg===fg && tb===fb) return;

  const stack = [[px, py]];
  while (stack.length) {
    const [x,y] = stack.pop();
    if (x<0||x>=W||y<0||y>=H) continue;
    const i = idx(x,y);
    if (data[i]!==tr||data[i+1]!==tg||data[i+2]!==tb||data[i+3]!==ta) continue;
    data[i]=fr; data[i+1]=fg; data[i+2]=fb; data[i+3]=255;
    stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
  }
  ctx.putImageData(imgData,0,0);
}

/* ════════════════════════════════════════════════════════════
   10. TOOLBAR SETUP
   ════════════════════════════════════════════════════════════ */

function setupToolbar() {
  // Tool buttons
  DOM.toolbar.querySelectorAll('[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      DOM.toolbar.querySelectorAll('[data-tool]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.tool = btn.dataset.tool;
      closeAllPopups();
    });
  });

  // Color palette button
  DOM.btnColorSwatch.addEventListener('click', e => {
    e.stopPropagation();
    DOM.sizePopup.classList.add('hidden');
    DOM.colorPalette.classList.toggle('hidden');
  });

  // Size button
  DOM.btnSize.addEventListener('click', e => {
    e.stopPropagation();
    DOM.colorPalette.classList.add('hidden');
    DOM.sizePopup.classList.toggle('hidden');
  });

  // Undo
  DOM.btnUndo.addEventListener('click', () => {
    if (state.undoStack.length) {
      DOM.ctx.putImageData(state.undoStack.pop(), 0, 0);
    } else {
      showToast('Nothing to undo!');
    }
  });

  // Clear
  DOM.btnClear.addEventListener('click', () => {
    const canvas = DOM.canvas;
    DOM.ctx.clearRect(0, 0, canvas.width / (window.devicePixelRatio||1), canvas.height / (window.devicePixelRatio||1));
    state.undoStack = [];
    showToast('🗑 Canvas cleared');
  });

  // Build palette
  COLORS.forEach(hex => {
    const swatch = document.createElement('div');
    swatch.className = 'palette-color' + (hex === state.color ? ' selected' : '');
    swatch.style.background = hex;
    swatch.title = hex;
    swatch.addEventListener('click', () => {
      selectColor(hex);
      DOM.colorPalette.classList.add('hidden');
    });
    DOM.paletteGrid.appendChild(swatch);
  });

  // Custom color picker
  DOM.customColorInput.addEventListener('input', e => {
    selectColor(e.target.value);
    DOM.customHexInput.value = e.target.value;
  });
  DOM.customHexInput.addEventListener('input', e => {
    const val = e.target.value;
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      selectColor(val);
      DOM.customColorInput.value = val;
    }
  });

  // Size slider
  DOM.sizeSlider.addEventListener('input', e => {
    state.brushSize = parseInt(e.target.value);
    DOM.sizeVal.textContent = state.brushSize;
  });
  DOM.sizeDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const sz = parseInt(dot.dataset.size);
      state.brushSize = sz;
      DOM.sizeSlider.value = sz;
      DOM.sizeVal.textContent = sz;
    });
  });

  // Close popups when clicking outside
  document.addEventListener('click', e => {
    if (!DOM.colorPalette.contains(e.target) && e.target !== DOM.btnColorSwatch)
      DOM.colorPalette.classList.add('hidden');
    if (!DOM.sizePopup.contains(e.target) && e.target !== DOM.btnSize)
      DOM.sizePopup.classList.add('hidden');
    if (!DOM.contextMenu.contains(e.target))
      DOM.contextMenu.classList.add('hidden');
  });

  // Initial color
  selectColor(state.color);
}

function selectColor(hex) {
  state.color = hex;
  DOM.colorPreview.style.background = hex;
  DOM.paletteGrid.querySelectorAll('.palette-color').forEach(s => {
    s.classList.toggle('selected', s.style.background === hexToRgbStr(hex) || s.title === hex);
  });
}

function hexToRgbStr(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgb(${r}, ${g}, ${b})`;
}

function closeAllPopups() {
  DOM.colorPalette.classList.add('hidden');
  DOM.sizePopup.classList.add('hidden');
}

/* ════════════════════════════════════════════════════════════
   11. GAME FLOW
   ════════════════════════════════════════════════════════════ */

function startGame() {
  state.round = 1;
  state.players.forEach(p => { p.score = 0; p.guessed = false; });
  DOM.roundTotal.textContent = state.totalRounds;
  showScreen('screen-game');
  setupCanvas();
  setupToolbar();
  setupGuessInput();
  setupMute();
  setupContextMenu();
  setupRating();
  setTimeout(() => startRound(), 600);
}

function startRound() {
  // Reset guesses
  state.players.forEach(p => p.guessed = false);
  state.hintTimers.forEach(t => clearTimeout(t));
  state.hintTimers = [];

  // Pick drawer (rotate)
  const drawerIdx = (state.round - 1) % state.players.length;
  state.currentDrawerId = state.players[drawerIdx].id;

  DOM.roundCurrent.textContent = state.round;
  renderLeaderboard();
  clearCanvas();

  const drawer = getPlayer(state.currentDrawerId);
  showToast(`✏️ ${drawer.name} is drawing now!`);

  if (state.currentDrawerId === state.myId) {
    // MY TURN — show word selection
    showWordSelection();
  } else {
    // BOT drawing — auto-pick word
    const words = pickWordChoices();
    state.currentWord = words[Math.floor(Math.random() * 3)];
    startDrawingPhase();
    setTimeout(() => botDraw(), 1000);
  }
}

function pickWordChoices() {
  const pool = state.customWords.length >= 3
    ? state.customWords
    : WORD_BANK;
  return pickRandom(pool, 3);
}

/* ────────────────── WORD SELECTION PHASE ─────────────────── */
function showWordSelection() {
  const words = pickWordChoices();
  DOM.wordCards.innerHTML = '';
  words.forEach(word => {
    const card = document.createElement('div');
    card.className = 'word-card bouncy-enter';
    card.textContent = word;
    card.addEventListener('click', () => {
      state.currentWord = word;
      hideOverlay(DOM.overlayWordSelect);
      clearWordSelectionTimer();
      startDrawingPhase();
    });
    DOM.wordCards.appendChild(card);
  });

  DOM.overlayWordSelect.classList.remove('hidden');
  startWordSelectionTimer(words[0]);
}

function startWordSelectionTimer(fallback) {
  state.wordSelectVal = 15;
  const circumference = 163.36;
  DOM.wordTimerCircle.style.strokeDashoffset = 0;
  DOM.wordTimerNum.textContent = 15;

  state.wordSelectTimer = setInterval(() => {
    state.wordSelectVal--;
    DOM.wordTimerNum.textContent = state.wordSelectVal;
    const offset = circumference * (1 - state.wordSelectVal / 15);
    DOM.wordTimerCircle.style.strokeDashoffset = offset;

    if (state.wordSelectVal <= 0) {
      clearWordSelectionTimer();
      state.currentWord = fallback;
      hideOverlay(DOM.overlayWordSelect);
      startDrawingPhase();
    }
  }, 1000);
}

function clearWordSelectionTimer() {
  clearInterval(state.wordSelectTimer);
  state.wordSelectTimer = null;
}

/* ────────────────── DRAWING PHASE ───────────────────────── */
function startDrawingPhase() {
  const word = state.currentWord;
  state.wordBlanks  = word.split('').map(c => c === ' ');
  state.hintRevealed = word.split('').map(c => c === ' ');

  // Show word to drawer
  if (state.currentDrawerId === state.myId) {
    DOM.wordDisplay.textContent = word.toUpperCase();
    DOM.wordDisplay.style.letterSpacing = '0.3em';
    DOM.guessInput.disabled = true;
    DOM.guessInput.placeholder = 'You are drawing! 🎨';
    setToolbarEnabled(true);
  } else {
    DOM.wordDisplay.textContent = wordToBlanks(word, state.hintRevealed);
    DOM.wordDisplay.style.letterSpacing = '0.18em';
    DOM.guessInput.disabled = false;
    DOM.guessInput.placeholder = 'Type your guess...';
    setToolbarEnabled(false);
  }

  DOM.wordHintCount.textContent = `${word.replace(/ /g,''  ).length} letters`;
  scheduleHints();
  startMainTimer();
}

function scheduleHints() {
  if (state.hintsCount === 0) return;
  const word = state.currentWord;
  const indices = word.split('').map((c,i) => c !== ' ' ? i : -1).filter(i => i >= 0);
  const hintIndices = pickRandom(indices, Math.min(state.hintsCount, indices.length));
  const hintArr = Array.isArray(hintIndices) ? hintIndices : [hintIndices];

  hintArr.forEach((idx, n) => {
    const delay = ((n+1) / (state.hintsCount+1)) * state.drawTime * 1000;
    const t = setTimeout(() => {
      state.hintRevealed[idx] = true;
      if (state.currentDrawerId !== state.myId) {
        DOM.wordDisplay.textContent = wordToBlanks(state.currentWord, state.hintRevealed);
        showToast(`💡 Hint: "${wordToBlanks(state.currentWord, state.hintRevealed).replace(/ /g,'')}"`);
      }
    }, delay);
    state.hintTimers.push(t);
  });
}

function startMainTimer() {
  state.mainTimerVal = state.drawTime;
  const circumference = 163.36;
  DOM.timerNum.textContent = state.drawTime;
  DOM.timerCircle.style.strokeDashoffset = 0;
  DOM.timerCircle.classList.remove('urgent');

  clearInterval(state.mainTimer);
  state.mainTimer = setInterval(() => {
    state.mainTimerVal--;
    DOM.timerNum.textContent = state.mainTimerVal;
    const offset = circumference * (1 - state.mainTimerVal / state.drawTime);
    DOM.timerCircle.style.strokeDashoffset = offset;

    if (state.mainTimerVal <= 10) {
      DOM.timerCircle.classList.add('urgent');
    }
    if (state.mainTimerVal <= 0) {
      endTurn();
    }

    // Bot guesses arrive during drawing
    if (state.currentDrawerId !== state.myId) {
      maybeBotGuess();
    }
  }, 1000);
}

function endTurn() {
  clearInterval(state.mainTimer);
  state.hintTimers.forEach(t => clearTimeout(t));
  showRoundEnd();
}

/* ════════════════════════════════════════════════════════════
   12. ROUND END & GAME OVER
   ════════════════════════════════════════════════════════════ */

function showRoundEnd() {
  DOM.revealedWordText.textContent = state.currentWord;

  // Calculate round scores
  DOM.roundScores.innerHTML = '';
  const sorted = [...state.players].sort((a,b) => b.score - a.score);
  sorted.forEach((p, i) => {
    const pts = p.guessed ? Math.max(50, 300 - i * 50) : 0;
    const div = document.createElement('div');
    div.className = 'round-score-item';
    div.style.animationDelay = `${i * 0.08}s`;
    div.innerHTML = `
      <span>${AVATARS[p.avatar]}</span>
      <strong style="flex:1">${p.name}</strong>
      <span class="round-score-pts">${pts > 0 ? '+' + pts : '—'}</span>
    `;
    DOM.roundScores.appendChild(div);
  });

  DOM.overlayRoundEnd.classList.remove('hidden');

  // Countdown to next round
  let cd = 5;
  DOM.nextRoundCountdown.textContent = cd;
  clearInterval(state.nextRoundTimer);
  state.nextRoundTimer = setInterval(() => {
    cd--;
    DOM.nextRoundCountdown.textContent = cd;
    if (cd <= 0) {
      clearInterval(state.nextRoundTimer);
      DOM.overlayRoundEnd.classList.add('hidden');
      if (state.round >= state.totalRounds) {
        showGameOver();
      } else {
        state.round++;
        startRound();
      }
    }
  }, 1000);
}

function showGameOver() {
  const sorted = [...state.players].sort((a,b) => b.score - a.score);
  DOM.podiumContainer.innerHTML = '';

  const order = [1, 0, 2]; // 2nd, 1st, 3rd visual podium
  const classes = ['silver','gold','bronze'];
  const medals  = ['🥈','🥇','🥉'];
  const heights = [65, 90, 45];

  order.forEach((rank, pos) => {
    const p = sorted[rank];
    if (!p) return;
    const div = document.createElement('div');
    div.className = 'podium-place';
    div.style.animationDelay = `${pos * 0.15}s`;
    div.innerHTML = `
      <div class="podium-medal">${medals[pos]}</div>
      <div class="podium-avatar">${AVATARS[p.avatar]}</div>
      <div class="podium-name">${p.name}</div>
      <div class="podium-score">${p.score} pts</div>
      <div class="podium-block ${classes[pos]}" style="height:${heights[pos]}px"></div>
    `;
    DOM.podiumContainer.appendChild(div);
  });

  DOM.overlayGameOver.classList.remove('hidden');
  startConfetti();

  // Winner toast
  if (sorted[0]) showToast(`🏆 ${sorted[0].name} wins the game!`, 4000);
}

DOM.btnPlayAgain?.addEventListener('click', () => {
  stopConfetti();
  DOM.overlayGameOver.classList.add('hidden');
  showScreen('screen-home');
});

/* ════════════════════════════════════════════════════════════
   13. GUESS INPUT & CHAT ENGINE
   ════════════════════════════════════════════════════════════ */

function setupGuessInput() {
  function handleGuess() {
    const raw   = DOM.guessInput.value.trim();
    if (!raw) return;
    DOM.guessInput.value = '';
    processGuess(state.myId, raw);
  }

  DOM.btnSendGuess.addEventListener('click', handleGuess);
  DOM.guessInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleGuess();
  });
}

function processGuess(playerId, text) {
  const player  = getPlayer(playerId);
  if (!player) return;

  const isMe    = playerId === state.myId;
  const correct = text.toLowerCase() === state.currentWord.toLowerCase();
  const dist    = levenshtein(text.toLowerCase(), state.currentWord.toLowerCase());

  if (player.guessed || state.currentDrawerId === playerId) {
    // Already guessed or it's the drawer — show as chat only
    addChatMessage(player.name, text, 'normal');
    return;
  }

  if (correct) {
    // Mark guessed
    player.guessed = true;
    const timeLeft = state.mainTimerVal;
    const pts      = Math.max(50, 100 + timeLeft * 2);
    player.score  += pts;

    // Show "guessed" message, hide word from others who haven't guessed
    addChatMessage(player.name, null, 'correct', `${player.name} guessed the word! 🎉`);
    showToast(`🎉 ${player.name} got it! +${pts} pts`);
    renderLeaderboard();

    if (isMe) {
      DOM.guessInput.disabled = true;
      DOM.guessInput.placeholder = "You guessed it! 🎉";
    }

    // Check if all (non-drawer) guessed
    const guessers = state.players.filter(p => p.id !== state.currentDrawerId);
    if (guessers.every(p => p.guessed)) {
      setTimeout(endTurn, 800);
    }
  } else if (dist === 1 && isMe) {
    // Close guess — only visible to the guesser
    addChatMessage(player.name, text, 'close',
      `"${text}" is very close! 🤏`
    );
  } else {
    // Normal message
    addChatMessage(player.name, text, 'normal');
  }
}

function addChatMessage(author, text, type = 'normal', overrideText = null) {
  const wrap = DOM.chatMessages;
  const div  = document.createElement('div');
  div.className = `chat-msg ${type}`;

  if (type === 'correct' || type === 'system') {
    div.textContent = overrideText || text;
  } else if (type === 'close') {
    div.textContent = overrideText;
  } else {
    div.innerHTML = `<span class="msg-author">${escapeHtml(author)}:</span>${escapeHtml(text)}`;
  }

  wrap.appendChild(div);
  wrap.scrollTop = wrap.scrollHeight;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ════════════════════════════════════════════════════════════
   14. BOT SIMULATION
   ════════════════════════════════════════════════════════════ */

let botGuessIntervals = [];

function maybeBotGuess() {
  const remaining = state.drawTime - state.mainTimerVal;
  const bots = state.players.filter(p => p.id !== state.myId && !p.guessed && p.id !== state.currentDrawerId);

  bots.forEach(bot => {
    // Each bot has increasing chance to guess over time
    const chance = remaining / state.drawTime * 0.12;
    if (Math.random() < chance) {
      // Random chat or correct guess
      if (Math.random() < 0.3) {
        addChatMessage(bot.name, pickRandom(BOT_CHAT_RANDOM), 'normal');
      } else {
        processGuess(bot.id, state.currentWord);
      }
    }
  });
}

/** Simulate a bot drawing with random strokes */
function botDraw() {
  const canvas = DOM.canvas;
  const ctx    = DOM.ctx;
  if (!ctx) return;

  const w = canvas.width / (window.devicePixelRatio || 1);
  const h = canvas.height / (window.devicePixelRatio || 1);
  const colors = [state.color, '#ef233c', '#3b9edd', '#06d6a0', '#ffd166', '#000'];
  let step = 0;
  const totalSteps = 18;

  const interval = setInterval(() => {
    if (step >= totalSteps || state.mainTimerVal <= 2) {
      clearInterval(interval);
      return;
    }
    ctx.lineWidth   = Math.random() * 12 + 3;
    ctx.strokeStyle = pickRandom(colors);
    ctx.lineCap     = 'round';
    ctx.beginPath();
    const x1 = Math.random() * w;
    const y1 = Math.random() * h;
    const x2 = x1 + (Math.random() - 0.5) * 120;
    const y2 = y1 + (Math.random() - 0.5) * 120;
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(
      (x1+x2)/2 + (Math.random()-0.5)*60,
      (y1+y2)/2 + (Math.random()-0.5)*60,
      x2, y2
    );
    ctx.stroke();
    step++;
  }, state.drawTime * 1000 / totalSteps);
}

/* ════════════════════════════════════════════════════════════
   15. LEADERBOARD
   ════════════════════════════════════════════════════════════ */

function renderLeaderboard() {
  const sorted = [...state.players].sort((a,b) => b.score - a.score);
  DOM.playerList.innerHTML = '';

  sorted.forEach((p, i) => {
    const li   = document.createElement('li');
    const rank = ['🥇','🥈','🥉'][i] || String(i+1);
    const isDrawer  = p.id === state.currentDrawerId;
    const isGuessed = p.guessed;
    const isMe      = p.id === state.myId;

    li.className = [
      'player-item',
      isDrawer  ? 'drawing' : '',
      isGuessed ? 'guessed' : '',
      isMe      ? 'me'      : '',
    ].filter(Boolean).join(' ');

    li.innerHTML = `
      <span class="player-rank">${rank}</span>
      <div class="player-avatar">${AVATARS[p.avatar]}</div>
      <div class="player-info">
        <div class="player-name-text">${escapeHtml(p.name)}</div>
        <div class="player-score">${p.score} pts</div>
      </div>
      ${isDrawer ? '<span class="player-pencil">✏️</span>' : ''}
    `;

    // Context menu on click (other players)
    if (!isMe) {
      li.addEventListener('click', e => showContextMenu(e, p));
    }

    DOM.playerList.appendChild(li);
  });
}

/* ════════════════════════════════════════════════════════════
   16. CONTEXT MENU
   ════════════════════════════════════════════════════════════ */

function setupContextMenu() {
  DOM.ctxKick.addEventListener('click', () => {
    if (state.contextTarget) startVoteKick(state.contextTarget);
    DOM.contextMenu.classList.add('hidden');
  });
  DOM.ctxMute.addEventListener('click', () => {
    if (state.contextTarget) {
      state.contextTarget.muted = !state.contextTarget.muted;
      showToast(state.contextTarget.muted
        ? `🔇 ${state.contextTarget.name} muted`
        : `🔊 ${state.contextTarget.name} unmuted`
      );
    }
    DOM.contextMenu.classList.add('hidden');
  });
  DOM.ctxReport.addEventListener('click', () => {
    showToast('🚩 Report submitted. Thanks!');
    DOM.contextMenu.classList.add('hidden');
  });
}

function showContextMenu(e, player) {
  state.contextTarget = player;
  DOM.ctxPlayerName.textContent = player.name;
  DOM.contextMenu.classList.remove('hidden');
  const x = Math.min(e.clientX, window.innerWidth - 180);
  const y = Math.min(e.clientY, window.innerHeight - 140);
  DOM.contextMenu.style.left = x + 'px';
  DOM.contextMenu.style.top  = y + 'px';
}

/* ════════════════════════════════════════════════════════════
   17. VOTE KICK
   ════════════════════════════════════════════════════════════ */

function startVoteKick(player) {
  state.voteTarget = player;
  state.voteCount  = 1; // initiator auto-votes
  const needed     = Math.ceil(state.players.length * 0.7);
  DOM.voteKickText.textContent = `Vote to kick ${player.name}? (${state.voteCount} of ${needed} votes needed)`;
  DOM.voteKickBanner.classList.remove('hidden');

  // Auto-dismiss after 12s
  setTimeout(() => {
    if (!DOM.voteKickBanner.classList.contains('hidden')) {
      DOM.voteKickBanner.classList.add('hidden');
      showToast(`Vote to kick ${player.name} failed.`);
    }
  }, 12000);
}

window.castVote = function(yes) {
  if (!state.voteTarget) return;
  const needed = Math.ceil(state.players.length * 0.7);
  if (yes) {
    state.voteCount++;
    if (state.voteCount >= needed) {
      // Kick!
      const name = state.voteTarget.name;
      state.players = state.players.filter(p => p !== state.voteTarget);
      DOM.voteKickBanner.classList.add('hidden');
      showToast(`⚡ ${name} was kicked!`);
      renderLeaderboard();
      state.voteTarget = null;
      return;
    }
  }
  DOM.voteKickBanner.classList.add('hidden');
  showToast(yes ? `Voted to kick! (${state.voteCount}/${needed})` : 'Vote cancelled.');
  state.voteTarget = null;
};

/* ════════════════════════════════════════════════════════════
   18. MUTE BUTTON
   ════════════════════════════════════════════════════════════ */

function setupMute() {
  DOM.btnMute.addEventListener('click', () => {
    state.muted = !state.muted;
    DOM.btnMute.textContent = state.muted ? '🔇' : '🔊';
    showToast(state.muted ? '🔇 Sound muted' : '🔊 Sound on');
  });
}

/* ════════════════════════════════════════════════════════════
   19. CANVAS RATING
   ════════════════════════════════════════════════════════════ */

function setupRating() {
  DOM.rateUp.addEventListener('click', () => {
    DOM.rateUp.classList.add('rated');
    showToast('👍 Nice drawing!');
    setTimeout(() => DOM.rateUp.classList.remove('rated'), 1000);
  });
  DOM.rateDown.addEventListener('click', () => {
    DOM.rateDown.classList.add('rated');
    showToast('👎 Come on, try harder! 😅');
    setTimeout(() => DOM.rateDown.classList.remove('rated'), 1000);
  });
}

/* ════════════════════════════════════════════════════════════
   20. CONFETTI
   ════════════════════════════════════════════════════════════ */

function startConfetti() {
  const canvas = DOM.confettiCanvas;
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#ffd166','#f72585','#3b9edd','#06d6a0','#b5179e','#4cc9f0','#ef233c'];
  state.confettiParticles = Array.from({length: 160}, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 100,
    w: Math.random() * 12 + 5,
    h: Math.random() * 6 + 3,
    color: pickRandom(colors),
    vx: (Math.random() - 0.5) * 3,
    vy: Math.random() * 3 + 2,
    rot: Math.random() * 360,
    rotV: (Math.random() - 0.5) * 6,
    opacity: 1,
  }));

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state.confettiParticles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle   = p.color;
      ctx.translate(p.x + p.w/2, p.y + p.h/2);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
      p.x   += p.vx;
      p.y   += p.vy;
      p.rot += p.rotV;
      if (p.y > canvas.height) {
        p.y = -20;
        p.opacity -= 0.01;
      }
    });
    state.confettiParticles = state.confettiParticles.filter(p => p.opacity > 0);
    if (state.confettiParticles.length) {
      state.confettiAnim = requestAnimationFrame(frame);
    }
  }
  state.confettiAnim = requestAnimationFrame(frame);
}

function stopConfetti() {
  cancelAnimationFrame(state.confettiAnim);
  const canvas = DOM.confettiCanvas;
  if (canvas) canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);
}

/* ════════════════════════════════════════════════════════════
   21. HELPER FUNCTIONS
   ════════════════════════════════════════════════════════════ */

function getPlayer(id) {
  return state.players.find(p => p.id === id);
}

function isMyTurn() {
  return state.currentDrawerId === state.myId;
}

function clearCanvas() {
  const canvas = DOM.canvas;
  if (!DOM.ctx || !canvas) return;
  const dpr = window.devicePixelRatio || 1;
  DOM.ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
  state.undoStack = [];
}

function setToolbarEnabled(enabled) {
  DOM.toolbar.style.pointerEvents = enabled ? 'all' : 'none';
  DOM.toolbar.style.opacity       = enabled ? '1' : '0.45';
}

function hideOverlay(el) {
  el.classList.add('hidden');
}

/* ════════════════════════════════════════════════════════════
   22. BOOT
   ════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initAvatarSelector();
  initHome();

  // Welcome toast after a brief moment
  setTimeout(() => showToast('🎨 Welcome to Picazo! Let's draw!'), 800);

  // Prevent context menu on canvas
  DOM.canvas?.addEventListener('contextmenu', e => e.preventDefault());
});
