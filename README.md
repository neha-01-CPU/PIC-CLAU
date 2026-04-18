# 🎨 Picazo — Sketch It. Guess It. Win It.

A production-ready Skribbl.io-style multiplayer drawing and guessing game built with pure HTML, CSS, and JavaScript. Featuring **glassmorphism** design, **fluid bouncy animations**, HD canvas, and full bot simulation.

---

## 🚀 Deploy to Vercel (3 steps)

### Option A — Drag & Drop (Fastest)
1. Go to [vercel.com](https://vercel.com) → Sign in (GitHub/email)
2. Click **"Add New Project"** → **"Deploy"**
3. Drag the entire `picazo/` folder into the upload zone
4. Click **Deploy** — done! 🎉

### Option B — Vercel CLI
```bash
# Install Vercel CLI
npm install -g vercel

# From inside the picazo/ folder
cd picazo
vercel

# Follow prompts — your game is live in ~30 seconds!
```

### Option C — GitHub (Auto-Deploy)
1. Push the `picazo/` folder to a GitHub repo
2. Go to vercel.com → New Project → Import from GitHub
3. Select the repo → Deploy

---

## 🎮 Features

| Feature | Details |
|---|---|
| **State Machine** | Skribbl.io 1:1: Word Select → Draw → Guess → Round End → Game Over |
| **Word Selection** | 3 glassmorphism word cards with 15s timer |
| **HD Canvas** | DPR-scaled for retina/4K — razor sharp on all screens |
| **Touch Drawing** | PointerEvent API — works on mobile, tablet, stylus |
| **Drawing Tools** | Pencil, Brush, Eraser, Fill, Line, Rect, Circle, Undo, Clear |
| **Color Palette** | 24 colors + custom hex input + color picker |
| **Hint System** | Letters auto-reveal based on Hints Intensity setting |
| **Bot Players** | 5 bots with realistic guessing + chat + drawing simulation |
| **Chat Engine** | Normal / Close Guess (yellow) / Correct (green, hidden from others) |
| **Toast Notifications** | Bouncy glassmorphism popups for all game events |
| **Leaderboard** | Live score + drawer highlight + guessed highlight |
| **Context Menu** | Vote Kick / Mute / Report per player |
| **Vote Kick** | 70% majority system with glass banner |
| **Round End** | Word reveal + per-player point breakdown |
| **Game Over** | Animated podium (1st/2nd/3rd) + confetti particle system |
| **Private Rooms** | Settings modal + copyable invite link generator |
| **Glassmorphism** | Full `backdrop-filter: blur()` glass UI throughout |
| **Mobile-First** | CSS Grid layout adapts perfectly to all screen sizes |
| **Virtual Keyboard Fix** | `position: fixed` prevents layout crush on mobile |

---

## 📁 File Structure

```
picazo/
├── index.html      # Full HTML structure with all screens/overlays
├── style.css       # Glassmorphism design system + responsive CSS Grid
├── script.js       # Game state machine + canvas + bot AI + all interactions
├── vercel.json     # Vercel deployment config
└── README.md       # This file
```

---

## 🎨 Design System

- **Font**: Fredoka One (display) + Nunito (body)  
- **Theme**: Icy blues, frosted glass, soft whites  
- **Animation**: `cubic-bezier(0.175, 0.885, 0.32, 1.275)` bounce on all popups  
- **Glow**: Continuous animated drop-shadow on primary buttons  
- **Hover**: "Shake & Glow" CSS animation on hover  

---

## 🔧 To Add Real Multiplayer

The frontend is a complete shell. To add real-time multiplayer, connect a **WebSocket** backend:

```js
// In script.js, replace bot simulation with:
const socket = new WebSocket('wss://your-backend.com');
socket.onmessage = (e) => {
  const { type, payload } = JSON.parse(e.data);
  // Handle: 'player-joined', 'draw-stroke', 'guess', 'word-selected', etc.
};
```

Recommended backends: **Socket.io + Node.js** (Render.com) or **Supabase Realtime**.

---

Built with ❤️ — 100% vanilla HTML/CSS/JS, zero dependencies.
