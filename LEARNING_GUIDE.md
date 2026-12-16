# Learn Web Development From Complete Scratch — Using Your Own Portfolio

Welcome, Siddharth! This guide assumes **zero prior knowledge of HTML, CSS, or JavaScript**. Instead of learning from abstract toy examples (`let apples = 5`), you are going to learn the entire modern web stack—from your very first HTML tag all the way to 60fps physics, serverless APIs, mobile Safari bug fixes, and live Vercel deployment—**by reading and tweaking the exact code powering your live website**.

> [!TIP]
> **How to use this guide:** Keep your local dev server running (`npm run dev` → `http://localhost:5173/`) side-by-side with your code editor inside `~/Downloads/Siddharth_Portfolio`. Every time you hit a **Try It Yourself** box, make the tiny edit, press Save (`⌘S`), and watch your browser update in real time!

---

## Chapter 0: The Big Picture — How Your Live Website Works

Every webpage you have ever opened is built from just **three core browser languages**, plus a lightweight server layer when you need live APIs:

```mermaid
flowchart LR
    HTML["1. HTML - index.html"] --> Browser["Web Browser"]
    CSS["2. CSS - tokens.css and global.css"] --> Browser
    JS["3. JavaScript and React - src/*.jsx"] --> Browser
    API["4. Vercel Serverless APIs - api/*.js"] --> JS
```

| Layer | Real Files in Your Project | What It Does |
|---|---|---|
| **HTML** | [index.html](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/index.html) | The skeleton: loads Google Fonts (`Fira Sans`, `Crimson Pro`), your pixel vinyl favicon ([favicon.svg](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/public/favicon.svg)), SEO/OpenGraph preview tags, a `<noscript>` fallback for web crawlers, and an empty `<div id="root"></div>` for React. |
| **CSS** | [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css) & [global.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/global.css) | The visual system: archival bone-cream (`#f3efe5`), pitch ink (`#090808`), cool periwinkle lavender (`#D3D3FF`), midnight obsidian dark mode, OKLCH gradients, alpha hairlines, responsive mobile grids, and blurred icon transitions. |
| **JavaScript & React** | [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx) & [src/](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src) | The brain & motion engine: 3D parallax, hover brush, rotating `developer.`/`designer.`/`builder.` word, 60fps ASCII physics, GSAP FLIP project zoom, Sunset Scroll theme switching, search drawer, and live data syncing. |
| **Serverless Backend** | [api/last-played.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/api/last-played.js) & [api/github-activity.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/api/github-activity.js) | Tiny backend Node.js functions hosted automatically by Vercel that safely fetch your live Apple Music song and live GitHub commits without CORS errors or API rate-limit blocks. |

### Your Project Folder Map
```text
Siddharth_Portfolio/
├── index.html                  <- Entry HTML page + SEO/OpenGraph/<noscript>
├── package.json                <- Dependencies (react, gsap, lenis, vite) & scripts
├── vercel.json                 <- Tells Vercel how to route /api/* vs React SPA
├── public/
│   ├── favicon.svg             <- Your Option #2 Spinning Vinyl 33⅓ pixel emblem
│   └── og-card.png             <- 1200x630 lavender social link preview card
├── api/
│   ├── last-played.js          <- Serverless Apple Music + ListenBrainz resolver
│   └── github-activity.js      <- Serverless Edge-cached GitHub commits & 14d bars
└── src/
    ├── main.jsx                <- Boots React and mounts <App /> into #root
    ├── App.jsx                 <- Master page shell (Hero, 5 sections, Lenis + GSAP)
    ├── data/
    │   └── portfolioData.js    <- Single source of truth for copy, projects, ramblings
    ├── services/
    │   ├── appleMusicSync.js   <- Client sync + localStorage cache for vinyl player
    │   └── githubSync.js       <- Client sync + relative time formatting for GitHub
    ├── styles/
    │   ├── tokens.css          <- Light & Dark OKLCH color tokens, type scale, spacing
    │   └── global.css          <- All layout, animation, and mobile responsive rules
    └── components/
        ├── HeroGrainyHorizon.jsx       <- Option #3 Sundog grainy lavender sky & dome
        ├── MorphingRoleWord.jsx        <- 3D rotating developer./designer./builder.
        ├── AppleMusicVinylCard.jsx     <- Spinning vinyl pill + mobile turntable sheet
        ├── SerifSearchDrawer.jsx       <- VADO "side push" minimal heading search
        ├── SunsetHorizon.jsx           <- Bézier orb arc that flips Light <-> Dark
        ├── ContactBridge.jsx           <- Scroll-drawn "you ──> me" SVG curve
        ├── RightNowStrip.jsx           <- Live 4-col status ledger inside About me
        ├── GitHubPulseStrip.jsx        <- Live commit + 14d bars inside What I've built
        ├── BlurIconSwap.jsx            <- Zero-jump blurred crossfade between 2 icons
        ├── DooIcons.jsx                <- Crisp custom inline SVG icons
        ├── ascii/
        │   ├── AsciiInterests.jsx      <- 60fps spring-mass ASCII canvas & hover lock
        │   └── asciiShapes.js          <- Generators: Hi, Octocat, LFC, Vinyl, Greninja, Camera
        ├── projects/
        │   └── FloatingProjectShowcase.jsx <- 4 tall grainy slabs + GSAP FLIP zoom portal
        └── reactbits/                  <- SplitText, BlurText, Magnet, ClickSpark
```

### What are Node.js, npm, and Vite?
Open [package.json](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/package.json):
- **Node.js** lets JavaScript run outside a web browser—both on your Mac terminal and on Vercel's backend servers (`api/*.js`).
- **npm (Node Package Manager)** is a library installer. Running `npm install` reads `package.json` and downloads `react`, `gsap`, `lenis`, and `vite` into `node_modules/`.
- **Vite** is your local dev server and production bundler:
  - `npm run dev` starts a fast local server (`http://localhost:5173/`) with **Hot Module Replacement** (changes appear instantly without reloading).
  - `npm run build` compiles, minifies, and hashes your code into `dist/` so it loads in milliseconds on real phones.

---

## Chapter 1: HTML From Scratch (The Skeleton)

HTML (**HyperText Markup Language**) uses **tags** wrapped in angle brackets (`<tag>content</tag>`) to tell the browser *what each piece of content means*.

Open [index.html](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/index.html) and read it from top to bottom:
- `<!doctype html>`: Tells the browser *"use modern HTML5 rules."*
- `<html lang="en" data-theme="light">`: The root wrapper. Notice **`data-theme="light"`**—that custom **data attribute** is the single switch that flips your entire website between Light Mode and Dark Mode!
- `<head> ... </head>`: Invisible setup metadata:
  - `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`: **Critical for mobile!** Without this line, phones zoom out and render your site like a tiny desktop page. `viewport-fit=cover` lets your lavender hero extend cleanly behind iPhone notches and Dynamic Islands.
  - `<title>`: Text shown in the browser tab.
  - `<link rel="icon" href="/favicon.svg" />`: Your spinning vinyl pixel tab icon.
  - `<meta property="og:..." />` & `<script type="application/ld+json">`: Invisible social preview cards & structured data (explained in Chapter 10!).
- `<body> ... </body>`: Everything visible on screen:
  - `<div id="root"></div>`: An empty box where [main.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/main.jsx) injects your entire React app!
  - `<noscript>...</noscript>`: Completely hidden in normal browsers; only shown if JavaScript is disabled or a text-only bot reads your URL.

### Semantic HTML Tags Used Across Your Site
Instead of using plain `<div>` everywhere, your portfolio uses **semantic tags** so screen readers, keyboard users, and Google understand your page structure:
- `<header>` → Floating top corners (`SIDDHARTH KAUSHAL`, vinyl pill, theme toggle, search)
- `<main>` → The main scrollable content shell
- `<section id="built">` → Each of your 5 major chapters (`#hero`, `#interests`, `#built`, `#ramblings`, `#contact`)
- `<h1>`, `<h2>`, `<h3>` → Heading hierarchy (only one `<h1>` per page: your name!)
- `<a href="...">` → Links that navigate somewhere (`target="_blank" rel="noopener noreferrer"` opens external sites safely in a new tab)
- `<button type="button">` → Interactive actions that *do* something on the page (toggle theme, play audio, zoom project, copy email)
- `<dl>`, `<dt>`, `<dd>` → Description lists (key/value pairs)—used cleanly in your **Right Now** ledger ([RightNowStrip.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/RightNowStrip.jsx)) and Project Case Study specs!

---

## Chapter 2: CSS From Scratch (Visual Craft, Layout & OKLCH)

CSS (**Cascading Style Sheets**) selects HTML elements and applies visual rules:
```css
/* Selector       Property       Value */
.section__title { color:         var(--ink); }
```
- **Tag selector:** `body { ... }` styles every `<body>`.
- **Class selector (`.`):** `.hero__title { ... }` styles elements with `className="hero__title"`.
- **Attribute selector (`[...]`):** `[data-theme='dark'] { ... }` activates *only* when `<html data-theme="dark">` is set!
- **Pseudo-classes (`:`):** `.social-link:hover { ... }` triggers when a mouse hovers over the link.

### 2.1 The Box Model (Why Spacing Sometimes Breaks)
Every HTML element is a rectangle made of 4 layers from inside out:
1. **Content** (text/image)
2. **`padding`** (breathing room *inside* the border)
3. **`border`** (the outline—in your site, subtle alpha hairlines)
4. **`margin`** (empty space pushing *outside* neighbors away)

Look at lines 10–14 of [global.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/global.css#L10-L14):
```css
*, *::before, *::after {
  box-sizing: border-box;
}
```
`box-sizing: border-box` is rule #1 of modern CSS: it ensures `width: 100%` *includes* padding and borders instead of accidentally overflowing off the right edge of a phone screen!

### 2.2 Flexbox vs. CSS Grid (The Only Two Layout Engines You Need)
- **Flexbox (`display: flex`)** arranges items in **1 dimension** (one row *or* one column). Example: `.floating-corners` places `SIDDHARTH KAUSHAL` on the left and the vinyl/theme/search cluster on the right using `justify-content: space-between; align-items: center;`.
- **CSS Grid (`display: grid`)** arranges items in **2 dimensions** (rows AND columns). Examples in your site:
  - `.poster-gridlines`: `grid-template-columns: repeat(9, 1fr);` draws your 9 equal vertical editorial columns (`1fr` = one equal fraction of available space).
  - `.proj-float-grid`: `repeat(4, minmax(0, 1fr))` on desktop → automatically switches to `repeat(2, minmax(0, 1fr))` on mobile so your 4 tall slabs form a clean `2×2` poster grid!
  - `.now-ledger__grid`: 4 columns on desktop → `2×2` hairline grid on phones.
  - `.hero__socials` on mobile (`<= 720px`): `grid-template-columns: repeat(3, auto); justify-content: space-between;` guarantees `GitHub`, `LinkedIn`, and `Instagram` stay locked on **one evenly aligned row** down to `320px` screens!

### 2.3 CSS Custom Properties (Variables) & OKLCH Color Math
Open [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css). A CSS variable starts with `--`:
```css
:root {
  --bg: oklch(0.949 0.014 86);      /* Archival bone-cream (#f3efe5) */
  --ink: oklch(0.115 0.006 40);     /* Editorial pitch ink (#090808) */
  --lavender-pastel: #d3d3ff;       /* True cool periwinkle lavender */
  --orchid: oklch(0.48 0.175 276);  /* Accessible deep periwinkle on cream */
  --alpha-hairline: oklch(0.115 0.006 40 / 0.11); /* 11% opacity hairline */
}

[data-theme='dark'] {
  --bg: oklch(0.125 0.016 278);     /* Deep midnight obsidian */
  --ink: oklch(0.949 0.014 86);     /* Archival cream text */
  --orchid: oklch(0.84 0.088 280);  /* Luminous lavender on dark */
}
```
Why **`oklch(L C H / alpha)`** instead of plain Hex (`#d3d3ff`)?
- **`L` (Lightness, `0` to `1`):** Matches how human eyes actually perceive brightness.
- **`C` (Chroma):** Saturation / richness (`0` = neutral gray, `0.18` = vivid periwinkle).
- **`H` (Hue, `0°–360°`):** Around `276°–282°` is true cool periwinkle lavender (zero pink/magenta!).
- **`/ alpha`:** Opacity (`0.11` = 11%). Using **alpha hairlines** lets gridlines and dividers absorb the cream, lavender, or obsidian background underneath seamlessly!
- **`linear-gradient(180deg in oklch, ...)`:** Normal RGB gradients turn muddy gray in the midpoint between cream and dark violet. Interpolating `in oklch` keeps your Sunset Horizon luminous all the way across!

### 2.4 Fluid Typography (`clamp()`) & Dynamic Viewport (`100dvh`)
Look at `--text-poster: clamp(3.1rem, 1.8rem + 6.9vw, 7.6rem);` in [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css#L25):
- `clamp(MIN, PREFERRED, MAX)` scales text smoothly as the window resizes—never smaller than `3.1rem`, never larger than `7.6rem`, and fluid in between using `vw` (viewport width)!
- **`min-height: 100dvh`** on `.hero`: On iOS Safari and mobile Chrome, the address bar shrinks and grows as you scroll. Classic `100vh` ignores the address bar and chops off your bottom social links; **`dvh` (Dynamic Viewport Height)** tracks the exact visible screen height live!

---

## Chapter 3: JavaScript From Absolute Zero

Open [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js)—this single file teaches almost every fundamental JavaScript building block!

### 3.1 Variables (`const` vs `let`)
A variable is a labeled box holding a value:
```javascript
const age = 19;    // `const` cannot be reassigned to a new value (default choice!)
let count = 0;     // `let` CAN be updated later (count = count + 1)
```
Rule of thumb: always write `const` first; only switch to `let` when you actually need to overwrite the box later.

### 3.2 The 5 Core Data Types
1. **String (text):** `'Siddharth Kaushal'`, `"hello"`, or template backticks `` `pushed ${minutes}m ago` `` (`${...}` injects any JS expression straight into the text!).
2. **Number:** Plain numbers with no quotes: `19`, `0.21`, `1080`.
3. **Boolean:** True/false switches: `isLive: true`, `phoneIsPlaceholder: false`.
4. **Object (`{ key: value }`):** Groups related properties describing one thing:
   ```javascript
   const PROFILE = {
     name: 'Siddharth Kaushal',
     age: 19,
     socials: {
       github: { handle: '@Siddharth29107', url: 'https://github.com/Siddharth29107' },
     },
   };
   PROFILE.name                 // -> 'Siddharth Kaushal'
   PROFILE.socials.github.url   // -> 'https://github.com/Siddharth29107'
   ```
   **Optional chaining (`?.`)**: You'll see `githubData?.latestRepo?.name` everywhere in your code. The `?.` means *"if the thing on the left is `null` or `undefined` (for example while the API is still loading), safely return `undefined` instead of crashing the whole website!"*
5. **Array (`[ item0, item1, ... ]`):** An ordered numbered list starting at index **`0`**:
   ```javascript
   const stack = ['React 19', 'GSAP', 'Lenis'];
   stack[0]       // -> 'React 19'
   stack.length   // -> 3
   ```
   Your `PROJECTS` variable is an **Array of Objects**—4 project objects inside one list!

### 3.3 Functions (Reusable Machines)
Functions take inputs (**parameters**), run logic, and `return` an output:
```javascript
// Named function declaration
function formatRelativeTime(isoString) {
  if (!isoString) return '';
  // ...
  return `${diffMin}m ago`;
}

// Arrow function (used constantly in React & callbacks)
const upgradeArtworkUrl = (url, size = 600) => {
  return url.replace(/\d+x\d+bb\.(jpg|png|webp)/i, `${size}x${size}bb.$1`);
};
```
Notice `size = 600`: that's a **default parameter** (if the caller doesn't pass `size`, it defaults to `600`).

### 3.4 Decisions (`if / else`, Ternary `? :`, and Short-Circuit `&&`)
```javascript
// Ternary operator: condition ? valueIfTrue : valueIfFalse
const label = isPlaying ? 'Pause' : 'Play';

// Logical AND (&&) inside JSX: only render the right side if the left side is truthy!
{project.isLive && <span className="proj-slab__live-badge">LIVE</span>}
```

### 3.5 Essential Array Methods (`.map()`, `.filter()`, `.reduce()`)
Modern JS almost never uses raw `for` loops to build UI lists:
- **`.map()` (transform every item):** In [FloatingProjectShowcase.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/projects/FloatingProjectShowcase.jsx#L540-L566), `projects.map((project) => <article>...</article>)` turns your 4 data objects in `PROJECTS` into 4 rendered floating slabs!
- **`.filter()` (keep items passing a test):** In [SerifSearchDrawer.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/SerifSearchDrawer.jsx#L120-L135), `.filter()` searches every section, interest, project, and rambling in real time as you type.
- **`.reduce()` (boil a list down to one number):** In [github-activity.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/api/github-activity.js#L162), `dailyActivity.reduce((sum, d) => sum + d.count, 0)` adds up every day's push count across 14 days into one total!

### 3.6 `import` & `export` (ES Modules)
Files share code cleanly using `export` and `import`:
- [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js): `export const PROFILE = { ... };`
- [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L5): `import { PROFILE, PROJECTS } from './data/portfolioData';`

### 3.7 The DOM & Events (How JS Controls the Page)
When Chrome loads `index.html`, it builds a live tree of elements in memory called the **DOM (Document Object Model)**, accessible via `document`:
- Flip your entire theme in one line ([App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L75)):
  ```javascript
  document.documentElement.dataset.theme = activeTheme;
  ```
  Setting `.dataset.theme = 'dark'` writes `data-theme="dark"` onto `<html>`, and CSS immediately swaps every OKLCH variable on the page!
- Listen for keyboard shortcuts (`⌘K` or `/`) with `window.addEventListener('keydown', (event) => { ... })`.

> [!NOTE]
> **Try It Yourself #1:** Open `http://localhost:5173/`, right-click → **Inspect** → **Console**, type `document.documentElement.dataset.theme = 'dark'`, and press Enter. You just commanded the DOM directly with JavaScript!

---

## Chapter 4: React 19 Made Simple (Components, State, Hooks & Portals)

React's golden rule:
> **UI is a function of State:** `UI = Component(props, state)`  
> Instead of manually hunting down HTML tags to mutate, you change a state variable and React automatically updates only the exact pixels that changed.

### 4.1 Components & Props
A React component is a Capitalized JS function returning **JSX** (HTML-like markup inside JavaScript). Look at [BlurIconSwap.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/BlurIconSwap.jsx):
```jsx
export function BlurIconSwap({ showSecond, first, second, size = 20 }) {
  return (
    <span className="blur-swap" style={{ '--swap-size': `${size}px` }}>
      <span className={!showSecond ? 'blur-swap__slot--active' : 'blur-swap__slot--inactive'}>
        {first}
      </span>
      <span className={showSecond ? 'blur-swap__slot--active' : 'blur-swap__slot--inactive'}>
        {second}
      </span>
    </span>
  );
}
```
- `{ showSecond, first, second, size }` are **props** passed from the parent (`<BlurIconSwap showSecond={activeTheme === 'dark'} first={<DooSun />} second={<DooMoon />} />`).
- Curly braces `{ ... }` inside JSX mean *"run JavaScript right here."*

### 4.2 The 5 React Hooks Powering Your Site
1. **`useState` (Component memory that re-renders the UI):**
   ```javascript
   const [searchOpen, setSearchOpen] = useState(false);
   ```
   Calling `setSearchOpen(true)` updates the value and tells React to re-render the search drawer!
   - **Pro Pattern — Derived State:** In [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L65-L71), `activeTheme` is *computed* from `baseTheme`, `sunsetEnabled`, and `pastSunset` instead of stored in a 4th `useState`. That guarantees manual Sun-button clicks and automatic Sunset Scroll flips **never go out of sync**!
   - **Pro Pattern — Lifting State Up:** Look at how your live song appears in *both* the top-right spinning vinyl pill AND the `Right Now` ledger inside `About me` without fetching Apple Music twice! [AppleMusicVinylCard.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/AppleMusicVinylCard.jsx#L109-L111) calls `onTrackChange?.(track)`, which stores `liveTrack` in parent [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L51) and passes it straight down to `<RightNowStrip liveTrack={liveTrack} />`!
2. **`useRef` (Silent memory + direct DOM handles — zero re-renders!):**
   Mutating `myRef.current = ...` never triggers a React re-render. That's why your 60fps ASCII physics engine stores `particlesRef`, `pointerRef`, and `<canvas ref={canvasRef} />` in refs—updating mouse coordinates 60 times a second with zero React lag!
3. **`useEffect` (Talking to the outside world: APIs, GSAP, Timers, DOM):**
   ```javascript
   useEffect(() => {
     // Runs after mount (and when anything in [dependencies] changes)
     fetchGitHubActivity('Siddharth29107').then(setGithubData);
     return () => { /* Cleanup runs before unmount to prevent memory leaks! */ };
   }, []); // Empty [] = run once on page load
   ```
4. **`useCallback` & `useMemo` (Avoiding redundant work):**
   - `useMemo(() => getFilmGrainDataUrl(), [])` in [HeroGrainyHorizon.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/HeroGrainyHorizon.jsx) generates your 160×160 canvas film-grain PNG **once** and reuses it across every render.
   - `useCallback` keeps function references stable so child `useEffect` hooks don't restart unnecessarily.
5. **`forwardRef` + `useImperativeHandle` & `createPortal` (Advanced React in your code!):**
   - **`forwardRef` + `useImperativeHandle`:** In [AsciiInterests.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/AsciiInterests.jsx#L160-L170), this lets [SerifSearchDrawer.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/SerifSearchDrawer.jsx) tell the ASCII canvas `interestsRef.current.morphTo('pokemon')` when someone searches "Greninja"!
   - **`createPortal(..., document.body)`:** In [FloatingProjectShowcase.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/projects/FloatingProjectShowcase.jsx#L574), clicking a project slab teleports its full-screen overlay directly into `document.body` so parent transforms/overflow clipping can never trap a `position: fixed` full-screen view!

> [!WARNING]
> **Real React 19 StrictMode Bug We Hit & Fixed:** In development mode, React 19 `<StrictMode>` intentionally mounts, unmounts, and immediately re-mounts every component once to catch missing cleanups. When we first built the project card zoom, our `hasZoomedInRef` stayed `true` during StrictMode's test unmount, causing the zoom animation to stall! Fixing the cleanup to reset `if (!completed) hasZoomedInRef.current = false;` ([FloatingProjectShowcase.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/projects/FloatingProjectShowcase.jsx#L502-L505)) made the zoom rock-solid!

---

## Chapter 5: Visual & Motion Engineering Inside Your Site

Every signature visual moment in your portfolio is powered by clean math and browser APIs—zero heavy templates!

### 5.1 Procedural Sundog Grainy Lavender Horizon ([HeroGrainyHorizon.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/HeroGrainyHorizon.jsx))
Instead of loading a heavy multi-megabyte hero JPEG, your hero backdrop is synthesized in ~60 lines of pure CSS + Canvas:
1. **Atmospheric Sky (`.hero-horizon__sky`):** A multi-stop `linear-gradient(180deg in oklch, ...)` blending archival cream (`#f3efe5`) into soft `#D3D3FF` lavender mist (or deep obsidian indigo in Dark Mode).
2. **Curved Dome Glow (`.hero-horizon__dome`):** A wide elliptical radial gradient anchored near `52% 84%` creating a soft horizon glow.
3. **35mm Procedural Film Grain:** An offscreen `160×160` `<canvas>` fills every pixel using a deterministic **Linear Congruential PRNG** (`seed = (seed * 1664525 + 1013904223) >>> 0`) with a triangular noise distribution (`u1 + u2 - 1`), exported once as a tiny PNG tile and layered with `mix-blend-mode: soft-light`!

### 5.2 Lenis Smooth Scroll + GSAP ScrollTrigger Sync ([App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L140-L185))
Monitors refresh at 60–120fps (`requestAnimationFrame`).
- **Lenis** intercepts jagged scroll-wheel ticks and interpolates them smoothly with inertia.
- `lenis.on('scroll', ScrollTrigger.update)` feeds Lenis's exact smoothed scroll position into **GSAP ScrollTrigger** every frame, while `gsap.ticker.add((time) => lenis.raf(time * 1000))` locks both libraries onto **one shared heartbeat** so scroll-linked animations never jitter!

### 5.3 Kinetic Hover Brush + 3D Rotating Role Word + Parallax
- **Proximity Hover Brush ([App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L370-L460)):** Every character in `Siddharth` and `Kaushal` is wrapped by `<SplitText />` into its own `<span class="hero-brush-char">`. On `pointermove`, we use the Pythagorean theorem:
  $$\text{dist} = \sqrt{(m_x - c_x)^2 + (m_y - c_y)^2} = \texttt{Math.hypot(mx - cx, my - cy)}$$
  Any letter inside the brush radius illuminates in cool lavender and gently swells upright (`scaleX`, `scaleY`, subtle kerning breath) without flipping to italic, then cools back smoothly after a `140ms` linger timer.
- **3D Mouse Parallax (`gsap.quickTo`):** Normalizing mouse position to `[-0.5, +0.5]` tilts `.hero__stage` (`rotationY`, `rotationX`) while shifting `.hero__orchid-stage` in the *opposite* direction (`-nx * 24`), creating optical depth. (Disabled automatically on coarse touch screens via `matchMedia('(pointer: coarse)')`!)
- **3D Rotating Role Word ([MorphingRoleWord.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/MorphingRoleWord.jsx)):** Cycles cleanly between `developer.` → `designer.` → `builder.` using per-character 3D vertical rotation (`rotationX`) with staggered timing.

### 5.4 Free-Flowing 60fps ASCII Particle Physics ([AsciiInterests.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/AsciiInterests.jsx) & [asciiShapes.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/asciiShapes.js))
This is genuine game-engine simulation running on an HTML5 `<canvas>` at 60fps:
1. **Offscreen Canvas Sampling (`sampleOffscreenCanvas`):** To build **Hi**, **GitHub Octocat**, **Liverpool Liver Bird**, **Greninja**, and the **16mm Cinema Camera**, we draw vector shapes onto an invisible `220×220` canvas, read every pixel with `ctx.getImageData()`, and convert opaque pixels into normalized `(nx, ny, density)` targets across an exact pool of **`1,080` particles** (`normalizePool()`). Special highlight colors (`#ffb420`) automatically tag particles as `special: true` (Octocat's twinkling commit star, Liver Bird's beak sprig, Camera's shimmering projector beam!).
2. **Hooke's Law Spring-Mass Solver (every frame):**
   ```javascript
   let ax = (tx - p.x) * 0.21;   // Spring pull toward target (tx, ty)
   let ay = (ty - p.y) * 0.21;
   p.vx = (p.vx + ax) * 0.71;    // Damping (0.71) creates silky air friction
   p.vy = (p.vy + ay) * 0.71;
   p.x += p.vx;
   p.y += p.vy;
   ```
3. **Live Per-Shape Animations:**
   - **GitHub Octocat (`building`):** Left tentacle points (`isTentacle: true`) wave gently with a sine curve (`Math.sin(t * 3.8 + src.nx * 5.8)`).
   - **Vinyl (`music`):** Every groove particle orbits live in tilted 3D polar coordinates (`Math.cos(a) * vr`, `Math.sin(a) * vr * cosTilt`).
   - **Greninja (`pokemon`):** The 4-blade Water Shuriken rotates continuously around its hub (`shurikenSpin = t * 4.4`) while trailing scarf points (`isScarf: true`) ripple in ninja wind!
4. **Hover-to-Morph + Click-to-Lock:** Just two states (`hoveredShape`, `lockedShape`) combined into `const displayedShape = hoveredShape || lockedShape;`. Hovering **`building things↗`** morphs straight to the GitHub Octocat, and clicking locks it while opening `github.com/Siddharth29107`!

### 5.5 Single-Stage GSAP FLIP Project Zoom ([FloatingProjectShowcase.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/projects/FloatingProjectShowcase.jsx))
**FLIP** stands for **First, Last, Invert, Play**—the gold-standard web technique for seamless card-to-page transitions:
1. **First:** The millisecond you click a floating slab (`Portfolio v1`), we measure its exact on-screen rectangle using `card.getBoundingClientRect()` (`top`, `left`, `width`, `height`).
2. **Spawn Stage:** We mount `.proj-zoom-stage` inside a `document.body` Portal at those *exact* starting coordinates with a single shared grainy horizon backdrop.
3. **Play:** GSAP smoothly animates the stage from `(originRect)` → `(top: 0, left: 0, width: 100vw, height: 100dvh)`.
4. **Why No Reflow Glitch?** Notice `.proj-fullpage` is locked at `width: 100vw` from frame 0 and stays `visibility: hidden` until `0.48s` into the zoom! Earlier, letting the text column stretch from `280px` → `1440px` mid-zoom caused chaotic text reflow ("windows flying everywhere"). Also, we split the CSS floating bob onto an inner `.proj-float-lift` wrapper so CSS `@keyframes` and GSAP ScrollTrigger never fight over the same `transform` property!

### 5.6 Sunset Scroll Bézier Arc & Contact SVG Curve
- **Sunset Scroll ([SunsetHorizon.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/SunsetHorizon.jsx)):** The dashed arc is a quadratic Bézier curve from left `(24, 54)` through control point `(130, -14)` to right `(236, 54)`. For any scroll progress $p \in [0, 1]$, the exact vertical position of the sun/moon orb is:
  $$y(p) = 54 - 136 \cdot p \cdot (1 - p)$$
  When $p = 0$ (page load), the orb sits cleanly at exact left `(24, 54)`—fixing an early bug where a hardcoded `cx="130"` briefly flashed the orb in the middle on load! Crossing the band center flips `pastSunset`, inverting Light ↔ Dark mode seamlessly.
- **Contact `"you" ──> "me"` ([ContactBridge.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ContactBridge.jsx)):** Measures the SVG path's pixel length with `path.getTotalLength()`, sets `strokeDasharray = totalLength`, and scrubs `strokeDashoffset` from `totalLength` (0% drawn) to `0` (100% drawn) as you scroll—moving the glowing lavender tip dot with `path.getPointAtLength(...)`!

---

## Chapter 6: Asynchronous JS, Serverless APIs & Live Telemetry

Your site stays alive automatically without you manually editing text every time you play a song or push code. Both live pipelines use the same professional architecture: **React UI → Client Service (`localStorage` cache) → Same-Origin Vercel Serverless Function (`/api/*`) → External APIs**.

```mermaid
sequenceDiagram
    participant Phone as "Browser on Phone or Laptop"
    participant Vercel as "Vercel /api Serverless Function"
    participant Ext as "ListenBrainz / Apple / GitHub"

    Phone->>Vercel: "GET /api/last-played or /api/github-activity"
    Vercel->>Ext: "Server-side fetch (no browser CORS, Edge cached)"
    Ext-->>Vercel: "JSON track / commit data"
    Vercel-->>Phone: "Clean JSON + Cache-Control header"
    Phone->>Phone: "Save to localStorage and update React state"
```

### 6.1 Live Apple Music Vinyl ([api/last-played.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/api/last-played.js) & [appleMusicSync.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/services/appleMusicSync.js))
1. **Why we moved this to a Vercel Serverless Function:** Initially, client-side JSONP calls from mobile Safari to Apple's iTunes Search endpoint got blocked by iOS Tracking Prevention or missed regional tracks (`IN` vs `US` storefronts), causing *"Couldn't fetch 30s clip"* on phones!
2. **How `/api/last-played` fixed it permanently:**
   - Queries ListenBrainz (`/playing-now`, falling back to `/listens?count=1`) for `@Siddharth29`.
   - Extracts the exact Apple Music Track ID from ListenBrainz's `mbid_mapping.url_rels` if present, then resolves across both `US` and `IN` Apple storefronts to guarantee HD `600×600` artwork + a playable 30s `.m4a` preview!
   - Uses `async / await` wrapped in `try / catch` so a network hiccup never crashes the UI.
   - Polls silently every `25s` *only* when `document.visibilityState === 'visible'` to save battery.

### 6.2 Live GitHub Pulse & Right Now ([api/github-activity.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/api/github-activity.js) & [githubSync.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/services/githubSync.js))
- **Rate-Limit Protection:** GitHub limits unauthenticated browsers to 60 API calls/hour per IP. Our serverless endpoint sets:
  ```javascript
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
  ```
  That single header tells Vercel's global Edge CDN to cache the JSON reply for **5 minutes**—so 10,000 visitors opening your portfolio only make **1** real request to GitHub every 5 minutes!
- **Parallel Fetching (`Promise.allSettled`):** Fetches your profile (`/users/Siddharth29107`), latest pushed repos (`/repos?sort=pushed`), and public events (`/events/public`) *simultaneously* instead of waiting one-by-one, then cross-checks `/commits?per_page=15` so your latest SHA (`5569f5b`), commit message, languages, and 14-day lavender sparkline bars are always 100% real!
- **Dev vs. Prod Awareness:** Notice `if (import.meta.env.DEV) return null;` inside both sync services—Vite's local dev server doesn't execute Vercel's `/api/*.js` files (it would return raw JavaScript source text!), so locally your services hit public endpoints directly while production uses `/api/*` automatically.

---

## Chapter 7: Mobile-First Engineering & Real iOS Bugs We Solved

Building a site that looks good on a `1440px` laptop is half the job—making it feel native on a `360px` Android and `390px` iPhone requires real engineering discipline:

1. **Zero Horizontal Overflow (`overflow-x: clip`):** Even 4 extra pixels from a wide headline or social link creates awkward side-scrolling wobble on phones. We audit every breakpoint (`980px`, `860px`, `720px`, `640px`, `420px`) down to `360px` width!
2. **Single-Row Aligned Mobile Socials ([global.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/global.css#L3700-L3860)):** On `390px` screens, `GitHub ↗`, `LinkedIn ↗`, and `Instagram ↗` originally totaled `343.5px` out of `350px`, wrapping `Instagram` onto a ragged second line on real iPhones. Switching `.hero__socials` to a 3-column symmetric CSS Grid (`grid-template-columns: repeat(3, auto); justify-content: space-between`) and hiding the redundant `↗` glyph below `420px` locked all 3 links onto one razor-clean row with `44px` touch targets!
3. **iOS Safari Audio Unlock (`playsInline` + On-Demand Recovery):** Mobile Safari forbids background scripts from calling `audio.play()` unless triggered synchronously inside a user tap. Adding `playsInline` on `<audio>` and triggering `findTrackPreview()` on tap if a clip wasn't preloaded yet makes playback work reliably on iPhones.
4. **Mobile Turntable Sheet & `2×2` Grids:** Instead of squeezing a tiny desktop dropdown off the screen edge, `.vinyl-popover` becomes a centered frosted-glass sheet (`position: fixed; left: 16px; right: 16px;`) on mobile, `.proj-float-grid` shifts to a clean `2×2` poster gallery, and `.now-ledger__grid` forms a crisp `2×2` hairline ledger with clean multi-line wrapping.
5. **Safe Areas & Scroll Offset:** Using `calc(env(safe-area-inset-top, 0px) + 5rem)` prevents the floating header from colliding with iPhone notches, and `scroll-margin-top: 5.25rem` on `.section` ensures clicking a Search Drawer heading never lands hidden underneath the header!

---

## Chapter 8: SEO, Social Previews & Why SPAs Look Blank to Bots

Remember when ChatGPT couldn't see your Vercel site's text—only the page title? Here's why!
- A React SPA sends an almost empty `index.html` (`<div id="root"></div>`) plus a `.js` bundle. Real browsers run JavaScript and paint the full site in milliseconds, **but link-preview bots (WhatsApp, LinkedIn, Discord, X) and simple web readers don't execute JavaScript!**
- **How we fixed it in [index.html](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/index.html) with zero visual change:**
  1. **OpenGraph & Twitter Meta Tags (`og:title`, `og:description`, `og:image`):** Point social platforms to your `1200×630` Sundog lavender preview card ([og-card.png](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/public/og-card.png)).
  2. **`JSON-LD` Structured Data (`schema.org/Person`):** Machine-readable JSON telling Google and AI tools your exact name, CSE student role, GitHub, LinkedIn, email, and skills.
  3. **Semantic `<noscript>` Summary:** Invisible when JavaScript runs, instantly readable by non-JS crawlers!

---

## Chapter 9: Git, GitHub & Automatic Vercel Deployment

Here is the real-world software deployment pipeline running your portfolio right now:

```mermaid
flowchart LR
    Local["Edit locally on Mac"] --> Build["npm run build test"]
    Build --> Commit["git add and git commit"]
    Commit --> GitHub["git push origin main to GitHub"]
    GitHub --> Vercel["Vercel Webhook Auto-Build"]
    Vercel --> Live["Live at homepage-three-lovat-33.vercel.app"]
```

### The 4 Git Commands You'll Use Every Day
Run inside `~/Downloads/Siddharth_Portfolio`:
```bash
git status                              # 1. See which files you edited or created
git add .                               # 2. Stage changes for the next snapshot
git commit -m "Add Algo Studio project" # 3. Save a named snapshot to local history
git push origin main                    # 4. Upload to GitHub -> Vercel deploys in ~20s!
```

### Crucial Deployment Lesson: The `vercel.json` Rewrite Trap!
Open [vercel.json](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/vercel.json):
```json
{
  "rewrites": [
    {
      "source": "/((?!api/).*)",
      "destination": "/index.html"
    }
  ]
}
```
Initially, a naive catch-all rewrite (`"source": "/(.*)"`) hijacked `/api/last-played` and returned `index.html` instead of running your serverless function! Adding the negative lookahead `(?!api/)` tells Vercel: *"Send normal page URLs to React (`index.html`), EXCEPT anything starting with `/api/`—execute those as backend serverless functions!"*

---

## Chapter 10: How to Maintain Your Site & 10-Day Practice Roadmap

### Quick Maintenance Cheat Sheet
- **Ship a new project (Slots #02–04):** Open [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js#L150-L355), replace `title`, `summary`, `overview`, `highlights`, `stack`, `metrics`, `liveUrl`, `repoUrl`, and set `isLive: true`. Your floating slab, `● LIVE` badge, full-screen case study, and Search Drawer all update automatically!
- **Update `Right Now` (`Learning` / `Studying`):** Edit `PROFILE.rightNow` in [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js#L53-L59).
- **Add real essays to `Some of my ramblings`:** Edit the `RAMBLINGS` array at the bottom of [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js#L360-L405).
- **Update your Instagram handle:** Edit `PROFILE.socials.instagram` in [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js#L30-L36).

### Your 10-Day Hands-On Coding Roadmap
The fastest way to master web dev is to **experiment on real code**. Do one 15-minute mission per day:

1. **Day 1 — JS Data Structures:** Open [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js). Edit `PROFILE.rightNow.learning` and replace Draft #01 in `RAMBLINGS` with a real 3-paragraph note in your own voice.
2. **Day 2 — CSS Tokens & OKLCH:** Open [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css). Temporarily change the hue `276` in `--orchid: oklch(0.48 0.175 276)` to `155` (emerald) or `35` (terracotta), watch the entire site re-theme, then undo (`⌘Z`).
3. **Day 3 — Flexbox, Grid & Mobile DevTools:** Press `⌘⌥I` in Chrome → click the **Phone/Tablet icon** → set width to `360px`. Inspect `.hero__socials` and `.now-ledger__grid` in the Elements panel and toggle properties on/off to see how CSS Grid distributes space.
4. **Day 4 — Events & Proximity Math:** Open [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L370-L460). Change the hover brush radius or linger timeout (`140` ms → `500` ms) and feel how the kinetic lavender trail behaves.
5. **Day 5 — React State Lifting:** Trace `liveTrack` across [AppleMusicVinylCard.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/AppleMusicVinylCard.jsx) → [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx) → [RightNowStrip.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/RightNowStrip.jsx). See how one `useState` keeps two separate components in sync!
6. **Day 6 — Async APIs & Network Tab:** Open Chrome DevTools → **Network** tab → filter by **Fetch/XHR** → reload your live Vercel site. Click `/api/last-played` and `/api/github-activity` and inspect the raw JSON replies and `Cache-Control` headers!
7. **Day 7 — GSAP Timelines:** Open [SerifSearchDrawer.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/SerifSearchDrawer.jsx) and slow down `stagger` and `duration` to watch the side-push + bottom-to-top heading mask reveal in slow motion.
8. **Day 8 — FLIP & Portals:** Open [FloatingProjectShowcase.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/projects/FloatingProjectShowcase.jsx). Add `console.log('Origin rect:', rect)` inside `handleOpenProject`, click `Portfolio v1`, and watch the exact pixel coordinates GSAP animates from!
9. **Day 9 — Canvas Physics Boss Level:** Open [AsciiInterests.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/AsciiInterests.jsx#L330-L335). Change `stiffness` (`0.05` = dreamy zero-gravity, `0.35` = snappy laser) and `damping` (`0.9` = bouncy elastic!). Then inspect `buildGithubShape()` in [asciiShapes.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/asciiShapes.js#L120-L231) and try sketching a brand-new 7th ASCII shape of your own!
10. **Day 10 — Ship Your Own Commit:** Make a real improvement (like writing your first real note in `RAMBLINGS`), run `npm run build` to verify zero errors, then `git add .` → `git commit -m "..."` → `git push origin main` and watch Vercel deploy your own commit live!

Whenever any line anywhere in this repo feels mysterious, paste it into chat and ask *"walk me through this line-by-line"*—that's the fastest way to turn reading code into writing code effortlessly.
