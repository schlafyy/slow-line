# Cosmos Academy

A space and astronomy learning app: 19 modules across 4 levels (Beginner → Intermediate → Advanced → Frontiers), with lessons, quizzes, flashcards, XP and ranks, plus a tappable animated Solar System.

Plain HTML/CSS/JS, no build step. Works offline once loaded and installs to your home screen.

## Install on your phone
- **iPhone (Safari):** open the site → Share → *Add to Home Screen*.
- **Android (Chrome):** open the site → ⋮ menu → *Install app* / *Add to Home screen*.

## Files
- `index.html` – layout and styles
- `data.js` – planets, lessons and quiz questions (add modules here; `lv` sets the level)
- `app.js` – app logic (levels unlock at 4/5 on every quiz of the previous level)
- `sw.js` – offline cache (bump `VERSION` after changing files)
- `manifest.json`, `icons/` – home-screen install
