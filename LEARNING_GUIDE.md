# Learn JavaScript & Modern Web Dev From Scratch — Using Your Own Portfolio

Welcome, Siddharth! This guide assumes **zero prior JavaScript knowledge**. Instead of learning from boring textbook examples (`let apples = 5`), you are going to learn every fundamental concept of HTML, CSS, JavaScript, React, APIs, and 60fps animation **using the real files inside your own portfolio**.

> [!TIP]
> **How to read this guide:** Keep your portfolio running (`npm run dev` → `http://localhost:5173/`) side-by-side with your code editor. Every time you reach a **Try It Yourself** box, actually make the small edit, hit Save (`⌘S`), and watch the browser update instantaneously!

---

## Chapter 0: The Big Picture (How Any Website Works)

Every website in the browser is made of just **three languages** working together:

```mermaid
flowchart LR
    HTML["1. HTML (index.html)<br/>The Skeleton & Content"] --> Browser["Web Browser<br/>(Chrome / Safari)"]
    CSS["2. CSS (tokens.css, global.css)<br/>Colors, Fonts, Layout & Motion"] --> Browser
    JS["3. JavaScript & React (src/*.jsx)<br/>Logic, Clicks, APIs & Physics"] --> Browser
```

| Layer | Real File in Your Project | What It Does |
|---|---|---|
| **HTML** | [index.html](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/index.html) | Loads your fonts (`Fira Sans`, `Crimson Pro`) and gives React an empty `<div id="root"></div>` to paint into. |
| **CSS** | [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css) & [global.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/global.css) | Defines your cream/ink/orchid palette, film grain, vertical poster gridlines, mobile sizing, and smooth transitions. |
| **JavaScript** | [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx) & everything in [src/](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src) | Responds to clicks & mouse movement, fetches your live Apple Music song from the internet, flips themes on scroll, and runs 60fps canvas physics. |

### What are Node, npm, and Vite?
Open [package.json](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/package.json). You'll see three names pop up constantly in web development:
- **Node.js:** Lets your Mac run JavaScript outside a browser (in the terminal).
- **npm (Node Package Manager):** An "App Store" for free code libraries. When we installed `react`, `gsap`, and `lenis`, `npm` downloaded them into `node_modules/` and listed them in `package.json`.
- **Vite:** Your dev server & bundler. While coding (`npm run dev`), Vite refreshes the browser the millisecond you hit Save. When you're ready to publish (`npm run build`), Vite packs everything neatly into `dist/`.

---

## Chapter 1: JavaScript From Absolute Zero

Open [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js). Believe it or not, this single file teaches 70% of core JavaScript syntax!

### 1.1 Variables (`const` vs `let`)
A **variable** is a labeled box that holds a value.
```javascript
const age = 19;          // `const` = cannot be reassigned to a new value later (use by default!)
let score = 0;           // `let`   = CAN be updated later (e.g., score = score + 1)
```
Rule of thumb: **Always use `const` unless you know the box's value needs to be overwritten later**, then use `let`. (Ignore old tutorials using `var`—modern JS doesn't need it.)

### 1.2 The 5 Basic Data Types
Look at `PROFILE` inside [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js#L7-L47):
1. **String (text):** Wrapped in quotes `'Siddharth Kaushal'`, `"hello"`, or backticks `` `Hello ${name}` `` (backticks let you inject variables with `${...}`!).
2. **Number:** Plain digits with no quotes: `19`, `0.21`, `-440`.
3. **Boolean (true / false):** Switches: `phoneIsPlaceholder: true`, `isPlaying: false`.
4. **Object (`{ key: value }`):** A dictionary grouping related facts about ONE thing:
   ```javascript
   const PROFILE = {
     name: 'Siddharth Kaushal',
     age: 19,
     email: 'kaushalsiddharth36@gmail.com',
   };
   // Reading values out with a dot:
   PROFILE.name   // -> 'Siddharth Kaushal'
   PROFILE.age    // -> 19
   ```
   Objects can even nest inside objects! That's why `PROFILE.socials.linkedin.url` works—you're walking down one folder at a time.
5. **Array (`[ item0, item1, item2 ]`):** An ordered numbered list (counting always starts at **`0`**!):
   ```javascript
   const stack = ['JavaScript', 'React', 'CSS'];
   stack[0]       // -> 'JavaScript'
   stack[2]       // -> 'CSS'
   stack.length   // -> 3
   ```
   Your `PROJECTS` variable is an **Array of Objects**: a list where each slot (`PROJECTS[0]`, `PROJECTS[1]`, `PROJECTS[2]`) is a project object!

### 1.3 `export` and `import` (Sharing Code Across Files)
Instead of shoving 3,000 lines into one giant file, JavaScript lets files share variables and functions:
- In `portfolioData.js`: `export const PROFILE = { ... };` says *"other files are allowed to use `PROFILE`."*
- In `App.jsx`: `import { PROFILE, PROJECTS } from './data/portfolioData';` pulls those exact boxes in!

### 1.4 Functions (Reusable Machines)
A **function** takes inputs (**parameters**), runs steps, and optionally hands back a result (**`return`**).

There are two ways to write the exact same function in modern JS:
```javascript
// 1. Classic `function` declaration
function add(a, b) {
  return a + b;
}

// 2. Arrow function (super common in React & callbacks!)
const add = (a, b) => {
  return a + b;
};

// Shorthand arrow function (when it's just one return expression):
const add = (a, b) => a + b;
```
Look at [appleMusicSync.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/services/appleMusicSync.js#L16-L21)—`upgradeArtworkUrl(url, size = 600)` takes a tiny thumbnail URL from Apple and replaces `100x100bb.jpg` with `600x600bb.jpg`! Notice `size = 600`: that's a **default parameter** (if nobody passes a size, it defaults to `600`).

### 1.5 Decisions (`if / else` and Ternary `? :`)
Programs make decisions using booleans:
```javascript
// Standard if / else
if (isPlaying) {
  audio.pause();
} else {
  audio.play();
}

// Ternary operator: condition ? valueIfTrue : valueIfFalse
// Used everywhere inside React UI!
const label = isPlaying ? 'Pause' : 'Play';
```
Whenever you see `A ? B : C` in your codebase, just read it in English as: *"If `A` is true, use `B`; otherwise use `C`."*

### 1.6 The Two Most Important Array Methods: `.map()` and `.filter()`
Forget writing clumsy `for` loops to build HTML lists—in modern JavaScript & React you use `.map()` and `.filter()` constantly:

1. **`.map()` — Transform every item in a list into something new:**
   In [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L611-L617):
   ```jsx
   {PROJECTS.map((project) => (
     <KokonutProjectCard key={project.id} project={project} />
   ))}
   ```
   JavaScript walks through your 3 objects in `PROJECTS`, runs the arrow function on each one, and returns 3 rendered `<KokonutProjectCard />` components!
2. **`.filter()` — Keep ONLY items that pass a true/false test:**
   In [SerifSearchDrawer.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/SerifSearchDrawer.jsx#L106-L115):
   ```javascript
   combined.filter((item) => {
     const hay = `${item.title} ${item.keywords}`.toLowerCase();
     return terms.every((t) => hay.includes(t));
   });
   ```
   Every time you type a letter into the side-push search bar, `.filter()` checks every section/project/interest and keeps ONLY the ones whose title or keywords include every word you typed!

> [!NOTE]
> **Try It Yourself #1:** Open [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js#L118-L161), copy one of the objects inside `PROJECTS`, paste it as a 4th item with `id: 'project-04'`, `index: '04'`, and a custom title, and hit Save. Because `PROJECTS.map()` loops dynamically, a 4th flip card AND a new search entry appear automatically!

---

## Chapter 2: How JavaScript Talks to the Browser (The DOM & Events)

When Chrome opens `index.html`, it builds a live tree of every HTML element in memory called the **DOM (Document Object Model)**, accessible through the global `document` object.

JavaScript can:
1. **Find elements:** `document.querySelector('#contact')` grabs `<section id="contact">`.
2. **Modify attributes or styles:**
   In [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L64):
   ```javascript
   document.documentElement.dataset.theme = activeTheme;
   ```
   `document.documentElement` is the `<html>` tag. Setting `.dataset.theme = 'dark'` writes `<html data-theme="dark">`. The instant that attribute flips, your CSS rule `[data-theme='dark']` in [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css#L102-L157) swaps EVERY color variable on the page at once!
3. **Listen for user Events:**
   ```javascript
   window.addEventListener('keydown', (event) => {
     if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
       event.preventDefault(); // stop browser's built-in shortcut
       setSearchOpen((prev) => !prev);
     }
   });
   ```
   That's the exact listener in [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L406-L423) that makes **`⌘K`** and **`/`** open your side-push search drawer!

> [!NOTE]
> **Try It Yourself #2:** On `http://localhost:5173/`, right-click → **Inspect** → open the **Console** tab. Type:
> ```javascript
> document.documentElement.dataset.theme = 'dark'
> ```
> and press Enter! You just directly commanded the DOM with JavaScript!

---

## Chapter 3: React Made Simple (Components, Props & Hooks)

Writing raw DOM commands (`document.createElement(...)`) gets messy fast when a page has interactive drawers, audio players, and flip cards. **React** solves this with one huge idea:

> **UI is just a function of State:** `UI = Component(state, props)`  
> You describe *what* the page should look like for any state, and whenever state changes, React updates only the tiny parts of the DOM that changed!

### 3.1 Components & JSX
Open [BlurIconSwap.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/BlurIconSwap.jsx).
A **React Component** is simply a JavaScript function whose name starts with a Capital Letter and returns **JSX** (HTML-like syntax inside JS):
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
- `{ showSecond, first, second, size }` are **Props** (inputs passed in by the parent, like `<BlurIconSwap showSecond={activeTheme === 'dark'} first={<DooSun />} second={<DooMoon />} />`).
- Inside JSX, curly braces `{ ... }` mean *"escape back into JavaScript here!"*
- Notice `className` instead of `class` (because `class` is a reserved word in JavaScript!).

### 3.2 `useState` — Component Memory That Updates the Screen
Look at [KokonutProjectCard.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/kokonut/KokonutProjectCard.jsx#L11):
```javascript
const [isFlipped, setIsFlipped] = useState(false);
```
`useState(false)` gives you a pair of things using **array destructuring**:
1. `isFlipped`: the current value (`false` at first).
2. `setIsFlipped`: the **setter function** you call to change it (`onClick={() => setIsFlipped(true)}`).

When you click **Inspect**, `setIsFlipped(true)` tells React: *"Hey, `isFlipped` changed! Re-run this component!"* React adds the class `koko-card--flipped`, and CSS smoothly rotates the card `180deg` in 3D!

#### Pro Pattern: Derived State (Look at Your Sunset Scroll!)
Look at [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L40-L60):
```javascript
const [baseTheme, setBaseTheme] = useState('light');
const [sunsetEnabled, setSunsetEnabled] = useState(true);
const [pastSunset, setPastSunset] = useState(false);

// Derived state — calculated directly, never out of sync!
const activeTheme =
  sunsetEnabled && pastSunset
    ? baseTheme === 'light' ? 'dark' : 'light'
    : baseTheme;
```
Why didn't we create a 4th `useState` for `activeTheme`? Because `activeTheme` is 100% determined by `baseTheme`, `sunsetEnabled`, and `pastSunset`. Computing it cleanly guarantees that clicking the Sun button AND scrolling across the Sunset Horizon **never fight each other**!

### 3.3 `useRef` — Silent Memory (Crucial for 60fps Animations!)
Suppose you want to track the mouse `(x, y)` inside your ASCII canvas 60 times per second. If you used `useState`, React would destroy and rebuild the component 60 times every second—causing lag!

Instead, `useRef` gives you a plain JavaScript box `{ current: ... }` that:
1. Persists across renders, AND
2. Can hold a direct reference to a real DOM element (`<canvas ref={canvasRef} />`, `<audio ref={audioRef} />`), AND
3. Mutating `myRef.current = ...` **never triggers a React re-render**!

That's why your entire 60fps ASCII physics loop in [AsciiInterests.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/AsciiInterests.jsx#L70-L82) stores `particlesRef`, `pointerRef`, and `canvasRef` in refs!

### 3.4 `useEffect` — Connecting React to the Outside World
Whenever a component needs to talk to something *outside* React—like starting Lenis, registering a GSAP animation, listening to keyboard events, or fetching data from ListenBrainz—you put it inside `useEffect(setupFn, [dependencies])`:

```javascript
useEffect(() => {
  // 1. Runs when component mounts (and whenever anything in [deps] changes)
  window.addEventListener('keydown', handleGlobalKey);

  // 2. Cleanup function: runs when component unmounts (prevents memory leaks!)
  return () => {
    window.removeEventListener('keydown', handleGlobalKey);
  };
}, []); // Empty `[]` = run ONCE when page loads!
```
Look at the dependency array `[...]`:
- `[]` → run once on mount.
- `[activeTheme]` → re-run whenever `activeTheme` flips (`light` ↔ `dark`).

---

## Chapter 4: Modern CSS Superpowers in Your Portfolio

Open [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css) and [global.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/global.css).

1. **OKLCH Colors & Alpha Hairlines (`tokens.css`):**
   ```css
   --bg: oklch(0.949 0.014 86);             /* L=94.9% lightness, C=0.014 chroma, H=86° warm cream */
   --orchid: oklch(0.55 0.265 335);         /* Vivid electric orchid pink */
   --alpha-grid: oklch(0.115 0.006 40 / 0.075); /* 7.5% opacity hairline */
   ```
   Unlike RGB/Hex, `oklch()` matches how human eyes perceive brightness, and `linear-gradient(180deg in oklch, ...)` prevents gradients from turning muddy gray in the middle!
2. **Dynamic Viewport (`100dvh`):**
   On mobile Safari/Chrome, the browser URL bar expands and shrinks. Classic `100vh` ignores that bar and cuts off buttons. `min-height: 100dvh` dynamically tracks the real visible screen height!
3. **Blurred Icon Swaps (`global.css` lines 199–230):**
   Placing two icons in the exact same CSS Grid cell (`grid-area: 1 / 1`) lets one fade/blur out (`filter: blur(7px); opacity: 0; transform: scale(0.62) rotate(-14deg)`) while the other sharpens in—zero layout jump!
4. **Seamless Orchid Photo in Light & Dark Mode:**
   - In Light Mode, `mix-blend-mode: multiply` melts the warm cream photo background invisibly into your cream paper and vertical gridlines.
   - In Dark Mode, `filter: invert(0.935) hue-rotate(180deg)` turns cream → black and keeps magenta → magenta, and `mix-blend-mode: screen` makes black transparent so the orchids glow right out of obsidian ink!

---

## Chapter 5: Asynchronous JavaScript & APIs (Your Live Apple Music Vinyl)

Open [appleMusicSync.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/services/appleMusicSync.js) and [AppleMusicVinylCard.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/AppleMusicVinylCard.jsx).

When your browser asks a server across the internet for your latest song, it takes ~200 milliseconds. JavaScript is single-threaded—if it froze everything while waiting, the whole page would lock up! So JS uses **Promises** and **`async / await`**:

```mermaid
flowchart LR
    A["1. fetch(ListenBrainz)<br/>@Siddharth29 playing-now"] --> B["2. Got title + artist<br/>e.g. White Ferrari · Frank Ocean"]
    B --> C["3. JSONP iTunes Search<br/>Apple public catalog"]
    C --> D["4. 600x600 Cover Art<br/>+ 30s .m4a Audio Preview"]
    D --> E["5. setTrack() updates<br/>Spinning Vinyl & audio tag"]
```

Look closely at `fetchFromListenBrainz` in [appleMusicSync.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/services/appleMusicSync.js#L127-L176):
```javascript
export async function fetchFromListenBrainz(username) {
  // `await` pauses ONLY this async function until the network reply arrives
  const nowRes = await fetch(`https://api.listenbrainz.org/1/user/${encoded}/playing-now`);
  const nowData = await nowRes.json(); // parse JSON text into a JS Object!
  ...
}
```
- **Error Handling (`try / catch`):** Networks fail! Wrapping `await fetch(...)` in `try { ... } catch { ... }` guarantees your website never crashes if Wi-Fi drops.
- **Why JSONP for Apple's iTunes Search API?** Browsers enforce **CORS** (Cross-Origin Resource Sharing), blocking `fetch()` to servers that don't send permission headers. Apple's iTunes Search endpoint supports **JSONP**: we dynamically create a `<script src="https://itunes.apple.com/search?...&callback=__itunesCb_123">`, Apple sends back JavaScript calling our callback function with the song data, and we resolve a `new Promise(...)`!
- **Auto-Polling:** Inside [AppleMusicVinylCard.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/AppleMusicVinylCard.jsx#L69-L89), `window.setInterval(..., 25000)` silently checks for your newest song every 25 seconds (only when the tab is visible!).
- **HTML5 Audio + Vinyl Progress Ring:** Listening to the `<audio>` element's `timeupdate` event calculates `progress = audio.currentTime / audio.duration` (`0.0` to `1.0`), which shrinks the orchid SVG circle's `strokeDashoffset` in real time as the vinyl spins!

---

## Chapter 6: How All 6 Cool Animations Actually Work

### 6.1 Lenis + GSAP Sync (`requestAnimationFrame`)
Screens refresh ~60 times per second (once every ~16.6ms). `requestAnimationFrame` is the browser's built-in heartbeat calling your animation code right before each frame paints.
In [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L121-L148):
- **Lenis** smooths raw mousewheel jumps into buttery inertia.
- `lenis.on('scroll', ScrollTrigger.update)` keeps GSAP informed of Lenis's exact scroll position on every frame.

### 6.2 Choreographed Hero Timeline & Headline Stall
In [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L164-L228), `gsap.timeline()` plays animations like tracks in a music editor:
- `0.00s`: vertical gridlines draw down (`scaleY: 0 → 1`)
- `0.14s`: orchid photo eases in
- `0.34s`: **ReactBits `SplitText`** reveals each letter (`stagger: 0.028` = 28ms apart!)
- `0.88s`: **the headline stalls** while `.orchid-blur-word__smear` blooms behind `builder.`
- `'+=0.14'`: *after* the stall finishes, the floating corners, bio, circular CTA, and DooIcons arrive!

### 6.3 The Pink Proximity Hover Brush (High-School Pythagoras!)
Look at [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L380-L405):
Every letter of your headline is wrapped in a `<span class="hero-brush-char">`. When your mouse moves to `(mx, my)`, we loop over every letter's center `(cx, cy)` and compute straight-line distance:
```javascript
const dist = Math.hypot(mx - cx, my - cy); // Same as Math.sqrt((mx-cx)² + (my-cy)²)
if (dist < 112) {
  // Inside the 112px circular brush -> turn solid orchid pink + gently swell!
  igniteChar(el, intensity);
} else {
  // Outside -> wait 140ms (liquid trail!) then spring back to normal
  coolChar(el);
}
```

### 6.4 3D Mouse Parallax (`gsap.quickTo`)
In [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L329-L335):
- We convert mouse position to `nx` and `ny` between `-0.5` (left/top edge) and `+0.5` (right/bottom edge).
- `gsap.quickTo()` smoothly tilts `.hero__stage` (`rotationY`, `rotationX`) while shifting `.hero__orchid-stage` in the **opposite direction** (`-nx * 24`), creating optical 3D depth!

### 6.5 Contact `"you" ──> "me"` Scroll-Drawn SVG Curve
Open [ContactBridge.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ContactBridge.jsx#L23-L71).
How do you make an SVG line draw itself as you scroll?
1. Measure the curve's exact pixel length: `const totalLength = path.getTotalLength();` (~341px).
2. Set `strokeDasharray = 341` (one giant dash equal to the whole curve!).
3. Slide the dash backward with `strokeDashoffset`:
   - `offset = 341` → 0% visible
   - `offset = 170` → 50% drawn
   - `offset = 0` → 100% drawn!
4. GSAP `ScrollTrigger` (`scrub: 0.75`) links scroll progress directly to `offset`, and `path.getPointAtLength(totalLength * drawn)` returns the exact `(x, y)` coordinates to move the glowing orchid tip dot right along the line!

### 6.6 Free-Flowing 60fps ASCII Art Physics (`AsciiInterests.jsx`)
Open [AsciiInterests.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/AsciiInterests.jsx) and [asciiShapes.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/asciiShapes.js).
This is real game-engine physics in ~25 lines of math:
1. **Sampling Shapes:** For `"Hi"`, **Liverpool Liver Bird**, **Charizard**, and **Cinema Camera**, `sampleOffscreenCanvas()` draws the shape onto an invisible 220×220 canvas, reads its pixels (`ctx.getImageData`), and records `(nx, ny, density)` coordinates for every non-transparent pixel.
2. **Spring-Mass Physics (Every Frame at 60fps):**
   Every one of the 1,080 ASCII characters has a position `(x, y)`, velocity `(vx, vy)`, and target `(tx, ty)`:
   ```javascript
   let ax = (tx - p.x) * 0.21;          // Hooke's Law: pull harder when farther from target!
   let ay = (ty - p.y) * 0.21;
   p.vx = (p.vx + ax) * 0.71;           // Damping (0.71) acts like smooth air friction
   p.vy = (p.vy + ay) * 0.71;
   p.x += p.vx;
   p.y += p.vy;
   ```
3. **Cursor Void:** If your mouse is within `74px` of particle `p`, we push `(ax, ay)` radially *away* from the mouse (`dx / dist * force`) and brighten `p.excite` so the rim around the void glows!
4. **Hover-to-Morph + Click-to-Lock:** Just two tiny `useState` values (`lockedShape` and `hoveredShape`) combined as `const displayedShape = hoveredShape || lockedShape;`!

---

## Chapter 7: Your 7-Day Hands-On Learning Roadmap

The best way to actually learn JavaScript is to **break and modify real code**. Try one small mission a day inside `~/Downloads/Siddharth_Portfolio`:

- **Day 1 (Data & Objects):** Open [portfolioData.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/data/portfolioData.js). Fix your real Instagram URL, customize your ramblings text, and add a real project when you build one.
- **Day 2 (CSS Variables & OKLCH):** Open [tokens.css](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/styles/tokens.css). Experiment with changing the hue number (`335`) in `--orchid: oklch(0.55 0.265 335)` to `155` (emerald) or `25` (crimson) and watch the whole site re-theme!
- **Day 3 (Events & Math):** Open [App.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/App.jsx#L384). Change `headlineRadius = 112` to `200`, or change `140` ms linger time to `600` ms, and feel how the pink hover brush changes!
- **Day 4 (React State):** Open [KokonutProjectCard.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/kokonut/KokonutProjectCard.jsx). Trace what happens from `onClick={() => setIsFlipped(true)}` → `className` → CSS `rotateY(180deg)`. Try making clicking *anywhere* on the card flip it!
- **Day 5 (Async & APIs):** Open [appleMusicSync.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/services/appleMusicSync.js). Add `console.log('ListenBrainz reply:', nowData)` inside `fetchFromListenBrainz`, open Chrome DevTools Console, and inspect the live JSON object coming from the internet!
- **Day 6 (GSAP Timelines):** Open [SerifSearchDrawer.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/SerifSearchDrawer.jsx#L150-L200). Change `stagger: 0.085` to `0.2` and `duration: 0.58` to `1.2` to see the heading mask reveal in slow motion!
- **Day 7 (Canvas Physics Boss Challenge):** Open [asciiShapes.js](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/asciiShapes.js) and [AsciiInterests.jsx](file:///Users/siddharthkaushal/Downloads/Siddharth_Portfolio/src/components/ascii/AsciiInterests.jsx). Try tweaking `stiffness` (`0.05` = floaty jelly, `0.3` = snappy laser!) or adding a brand-new 5th interest word and your own custom shape!

Whenever any line in any file looks weird, just paste it in a chat and ask *"explain this line to me like I'm brand new to JS"*—that's the fastest way to level up!
