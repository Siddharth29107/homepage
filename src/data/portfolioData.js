/**
 * Single source of truth for Siddharth Kaushal's portfolio.
 * Edit values here to update copy, links, projects, ramblings, or Sid's Bot quotes
 * across the entire site (including the Serif Search Drawer!).
 */

export const PROFILE = {
  name: 'Siddharth Kaushal',
  firstName: 'Siddharth',
  lastName: 'Kaushal',
  accentWord: 'developer.',
  age: 19,
  role: 'Computer Science & Engineering Student',
  metaLines: ['19 · CSE STUDENT', 'SOFTWARE & INTERFACES'],
  email: 'kaushalsiddharth36@gmail.com',
  phoneDisplay: '+91 84488 27334',
  phoneHref: '+918448827334',
  phoneIsPlaceholder: false,
  socials: {
    github: {
      label: 'GitHub',
      handle: '@Siddharth29107',
      url: 'https://github.com/Siddharth29107',
    },
    linkedin: {
      label: 'LinkedIn',
      handle: '/in/siddharth-kaushal29107',
      url: 'https://www.linkedin.com/in/siddharth-kaushal29107',
    },
    instagram: {
      label: 'Instagram',
      // Replace with your exact Instagram username anytime (e.g. https://www.instagram.com/yourhandle)
      handle: '@siddharth',
      url: 'https://www.instagram.com/',
      needsHandleUpdate: true,
    },
  },
  appleMusic: {
    // Always synced to Siddharth's live ListenBrainz -> Apple Music account
    listenBrainzUser: 'Siddharth29',
    defaultSearchQuery: 'Frank Ocean Pink + White',
    fallbackTrack: {
      title: 'Syncing Apple Music…',
      artist: 'Siddharth29',
      album: '',
      artwork: '',
      previewUrl: '',
      appleMusicUrl: 'https://listenbrainz.org/user/Siddharth29/',
      source: 'Apple Music · @Siddharth29',
    },
  },
  rightNow: {
    githubUser: 'Siddharth29107',
    buildingFallback: 'portfolio & web interfaces',
    learning: 'DSA · Backend APIs · Motion',
    studying: 'B.Tech CSE · India',
    locationTag: 'INDIA',
  },
};

export const SECTIONS = [
  {
    id: 'hero',
    title: 'Intro',
    subtitle: 'Siddharth Kaushal — 19, CSE student',
    keywords: ['home', 'top', 'siddharth', 'kaushal', 'cse', 'student', 'bio', 'hero', 'orchid'],
  },
  {
    id: 'interests',
    title: 'About me',
    subtitle: 'Interactive ASCII art — building things, football, music, pokemon & movies',
    keywords: ['about', 'me', 'siddharth', 'interests', 'ascii', 'building', 'github', 'octocat', 'football', 'music', 'vinyl', 'pokemon', 'greninja', 'movies', 'camera', 'hi'],
  },
  {
    id: 'built',
    title: "What I've built",
    subtitle: 'Floating project cards — click to zoom into full case studies',
    keywords: ['projects', 'work', 'built', 'code', 'apps', 'portfolio', 'builds', 'showcase'],
  },
  {
    id: 'ramblings',
    title: 'Some of my ramblings',
    subtitle: 'Notes, essays, and half-baked ideas',
    keywords: ['blog', 'writing', 'notes', 'essays', 'ramblings', 'thoughts', 'articles'],
  },
  {
    id: 'contact',
    title: 'Contact me',
    subtitle: 'Email, phone, GitHub, LinkedIn, and Instagram',
    keywords: ['contact', 'contact me', 'email', 'phone', 'reach', 'message', 'github', 'linkedin', 'instagram', 'talk'],
  },
];

/**
 * Existential & darkly sharp wisdom dispensed by Sid's Black & Red Rive Bot.
 */
export const BOT_QUOTES = [
  {
    text: 'I am a cage, in search of a bird.',
    author: 'Franz Kafka',
  },
  {
    text: 'A book must be the axe for the frozen sea within us.',
    author: 'Franz Kafka',
  },
  {
    text: "Don't bend; don't water it down; don't try to make it logical; don't edit your own soul according to the fashion.",
    author: 'Franz Kafka',
  },
  {
    text: 'Beyond a certain point there is no return. This point has to be reached.',
    author: 'Franz Kafka',
  },
  {
    text: 'Start with what is right rather than what is acceptable.',
    author: 'Franz Kafka',
  },
  {
    text: 'One must still have chaos in oneself to be able to give birth to a dancing star.',
    author: 'Friedrich Nietzsche',
  },
  {
    text: 'The mystery of human existence lies not in just staying alive, but in finding something to live for.',
    author: 'Fyodor Dostoevsky',
  },
  {
    text: 'In the midst of winter, I found there was, within me, an invincible summer.',
    author: 'Albert Camus',
  },
  {
    text: 'I have always imagined that Paradise will be a kind of library.',
    author: 'Jorge Luis Borges',
  },
  {
    text: 'Write with fury, debug with ice. Every great program starts as a strange hallucination.',
    author: 'Franz Kafka (if he wrote JS)',
  },
  {
    text: 'Life can only be understood backwards; but it must be lived forwards.',
    author: 'Søren Kierkegaard',
  },
];

/**
 * Placeholder project slots for "What I've built".
 * 4 tall floating alpha-bordered slabs matching the realevate.agency geometry & vertical text
 * format, filled with Sundog-inspired grainy atmospheric horizon gradients.
 * Click any card to smoothly zoom into its dedicated full-screen project page.
 */
export const PROJECTS = [
  {
    id: 'project-01',
    index: '01',
    shortTitle: 'Portfolio v1',
    title: 'Portfolio v1 — Motion, ASCII Physics & Live Telemetry',
    captionTop: '01 · LIVE · REACT · GSAP · VERCEL',
    captionBottom: 'Interactive Web & Serverless APIs',
    category: 'Creative Dev · Full-Stack Frontend',
    status: 'Live in production',
    isLive: true,
    year: '2026',
    surface: '#0a1936',
    accent: '#f0b882',
    horizon: {
      // Sundog Dawn — Midnight Cobalt -> Hazy Blue Mist -> Glowing Warm Amber
      skyTop: '#07142c',
      skyMid: '#132d59',
      haze: '#6f8fb0',
      glow: '#de955b',
      base: '#9f5d34',
      bloomA: 'rgba(154, 188, 224, 0.52)',
      bloomB: 'rgba(238, 168, 106, 0.82)',
    },
    summary:
      'Designed and engineered from scratch — combining a 60fps HTML5 Canvas ASCII particle engine, same-origin Vercel serverless APIs for live Apple Music & GitHub sync, and single-stage GSAP FLIP transitions.',
    overview:
      'Instead of shipping a static template, I treated my own corner of the internet as an engineering playground: custom spring-mass ASCII physics that morph across six sculptures, server-side API proxies that eliminate mobile CORS failures and rate limits, and a perceptual OKLCH palette that transitions smoothly between light cream and midnight obsidian on scroll.',
    highlights: [
      {
        label: '60fps ASCII Particle Engine',
        detail:
          'Built an offscreen canvas sampler and spring-mass solver driving 1,080 monospace glyphs at 60fps — morphing cleanly between Hi, a waving GitHub Octocat, Liverpool’s Liver Bird, spinning 33⅓ vinyl, Greninja with a rotating 4-blade Water Shuriken, and a dual-reel cinema camera.',
      },
      {
        label: 'Serverless Live Sync (/api)',
        detail:
          'Engineered two same-origin Vercel functions: /api/last-played chains ListenBrainz with multi-storefront (US/IN) Apple Music track-ID resolution for reliable 30s .m4a previews on mobile, while /api/github-activity Edge-caches live commits, repos, and 14-day push telemetry.',
      },
      {
        label: 'Single-Stage FLIP & OKLCH Motion',
        detail:
          'Eliminated mid-zoom layout reflow by locking the full-screen project portal to 100vw inside a single clipped GSAP stage synced with Lenis RAF, paired with procedural 35mm canvas film grain and a scroll-driven Bézier sunset horizon.',
      },
    ],
    stack: ['React 19', 'GSAP', 'Lenis', 'HTML5 Canvas', 'Vercel API', 'OKLCH'],
    role: 'Solo Engineer & Designer',
    timeline: 'Shipped · 2026',
    metrics: ['60fps · 1,080 particles', '2 serverless APIs', '0 UI libraries'],
    placeholderNote: 'Live at homepage-three-lovat-33.vercel.app · Open source on GitHub',
    repoUrl: 'https://github.com/Siddharth29107/homepage',
    liveUrl: 'https://homepage-three-lovat-33.vercel.app/',
    href: 'https://github.com/Siddharth29107/homepage',
  },
  {
    id: 'project-02',
    index: '02',
    shortTitle: 'Algo Studio',
    title: 'Algorithms & Visualizers — Slot Reserved',
    captionTop: '02 · SKETCHING',
    captionBottom: 'CSE Interactive & Canvas',
    category: 'CSE Interactive · Canvas',
    status: 'Sketching',
    year: '2026',
    surface: '#0e2820',
    accent: '#c9e0d3',
    horizon: {
      // Alpine Evergreen — Deep Pine Forest -> Misty Eucalyptus -> Sunlit Sage Sand
      skyTop: '#0a1f19',
      skyMid: '#193e33',
      haze: '#6b9184',
      glow: '#cbb997',
      base: '#7e735c',
      bloomA: 'rgba(142, 184, 168, 0.5)',
      bloomB: 'rgba(222, 202, 164, 0.78)',
    },
    summary:
      'Placeholder for an interactive CSE tool — pathfinding visualizers, data-structure playgrounds, or a tiny browser compiler.',
    overview:
      'Built to make abstract Computer Science concepts tangible at 60 frames per second. Replace this placeholder with your interactive visualizer, graph solver, or systems experiment — complete with live controls or walkthroughs.',
    highlights: [
      {
        label: 'Interactive Engine',
        detail:
          'Real-time HTML5 Canvas / WebGL step-by-step execution so anyone can pause, scrub, and test edge cases live.',
      },
      {
        label: 'Under the Hood',
        detail:
          'Document time & space complexity trade-offs, custom data structures, and how you kept frame rendering silky smooth.',
      },
      {
        label: 'Next Iteration',
        detail:
          'Planned upgrades like shareable graph presets, benchmark comparisons, or keyboard-first stepping.',
      },
    ],
    stack: ['Data Structures', 'Canvas', 'Algorithms', 'TypeScript'],
    role: 'Core Engineering & UI',
    timeline: 'Target · Q3 2026',
    placeholderNote: 'Great candidate for a visual CSE semester project.',
    repoUrl: '',
    liveUrl: '',
    href: '#contact',
  },
  {
    id: 'project-03',
    index: '03',
    shortTitle: 'Systems Lab',
    title: 'Systems or Full-Stack Build — Slot Reserved',
    captionTop: '03 · QUEUED NEXT',
    captionBottom: 'Full-Stack & Backend APIs',
    category: 'Full-Stack · Backend APIs',
    status: 'Queued next',
    year: '2026',
    surface: '#1b1128',
    accent: '#d3d3ff',
    horizon: {
      // Lavender Dusk — Velvet Aubergine -> Periwinkle Haze -> Radiant #D3D3FF Mist
      skyTop: '#130b20',
      skyMid: '#2a1c47',
      haze: '#7c76b8',
      glow: '#c9c4ff',
      base: '#766fb8',
      bloomA: 'rgba(176, 172, 255, 0.56)',
      bloomB: 'rgba(211, 211, 255, 0.84)',
    },
    summary:
      'Placeholder for a full-stack application with a real backend, clean API architecture, and thoughtful editorial UI polish.',
    overview:
      'A complete end-to-end product combining fast database queries, resilient API design, authentication, and zero-clutter frontend craft. Swap in your architecture notes, API latency benchmarks, and deployment URL when live.',
    highlights: [
      {
        label: 'System Architecture',
        detail:
          'Outline how the frontend talks to your backend, database schema choices, caching strategy, and error handling.',
      },
      {
        label: 'API & Data Flow',
        detail:
          'Highlight clean REST/WebSocket endpoints, real-time sync mechanics, or background jobs powering the app.',
      },
      {
        label: 'Deployment & Scale',
        detail:
          'Link to the live production deployment, GitHub source code, and lessons learned shipping to real users.',
      },
    ],
    stack: ['Node.js', 'SQL', 'REST APIs', 'React'],
    role: 'Full-Stack Builder',
    timeline: 'Target · Q4 2026',
    placeholderNote: 'Add a live demo URL and GitHub repo link here when ready.',
    repoUrl: '',
    liveUrl: '',
    href: '#contact',
  },
  {
    id: 'project-04',
    index: '04',
    shortTitle: 'Design Craft',
    title: 'Creative UI & Motion Experiments — Slot Reserved',
    captionTop: '04 · EXPLORING',
    captionBottom: 'Shaders, Motion & Interfaces',
    category: 'Creative UI · Motion Craft',
    status: 'Exploring',
    year: '2026',
    surface: '#121218',
    accent: '#e2c4be',
    horizon: {
      // Obsidian Rose-Dusk — Matte Charcoal -> Smoky Slate -> Misty Warm Rose-Pearl
      skyTop: '#0d0d13',
      skyMid: '#22212e',
      haze: '#7b7382',
      glow: '#d4ada8',
      base: '#7d6166',
      bloomA: 'rgba(182, 166, 188, 0.48)',
      bloomB: 'rgba(222, 182, 174, 0.78)',
    },
    summary:
      'Placeholder for experimental UI engineering — micro-interactions, WebGL textures, custom typography tools, and design systems.',
    overview:
      'A sandbox reserved for pure visual engineering and interface experiments. Document interactive prototypes, GSAP choreography studies, or open-source UI primitives you craft along the way.',
    highlights: [
      {
        label: 'Interaction Design',
        detail:
          'Break down spring physics, gesture responsiveness, and how motion clarifies spatial hierarchy.',
      },
      {
        label: 'Visual Systems',
        detail:
          'Explore OKLCH color systems, tactile grain synthesis, and responsive typography scales.',
      },
      {
        label: 'Open Source',
        detail:
          'Package reusable React components or micro-utilities for other student builders to try.',
      },
    ],
    stack: ['React', 'GSAP', 'WebGL', 'OKLCH'],
    role: 'Design Engineer',
    timeline: 'Ongoing · 2026',
    placeholderNote: 'Swap this slot in src/data/portfolioData.js whenever you ship a UI study.',
    repoUrl: '',
    liveUrl: '',
    href: '#contact',
  },
];

/**
 * Placeholder entries for "Some of my ramblings".
 * Clicking any entry expands its preview smoothly right on the page.
 */
export const RAMBLINGS = [
  {
    id: 'rambling-01',
    index: '01',
    date: 'Draft · 01',
    readTime: '2 min',
    title: 'Starting a portfolio before having ten finished projects',
    excerpt:
      'Waiting until everything is finished means never publishing. Building the home first creates pressure to fill the shelves.',
    body: 'This is a placeholder note in your ramblings archive. Use this space to document what you are learning in CSE, bugs that took three hours to fix, or ideas that caught your curiosity. Honest, short technical notes age much better than polished LinkedIn fluff.',
  },
  {
    id: 'rambling-02',
    index: '02',
    date: 'Draft · 02',
    readTime: '3 min',
    title: 'Why perceptual color spaces like OKLCH feel calmer than RGB',
    excerpt:
      'Notes on keeping cream, pitch ink, and cool lavender legible across light mode and dark mode without muddy gradient midpoints.',
    body: 'Placeholder entry: In standard sRGB gradients, interpolating between warm cream and deep ink often dips through a dull gray middle. Interpolating in OKLCH keeps perceptual lightness and chroma balanced—making sunset transitions look intentional.',
  },
  {
    id: 'rambling-03',
    index: '03',
    date: 'Draft · 03',
    readTime: '4 min',
    title: 'How scroll animations work under the hood (Lenis + GSAP)',
    excerpt:
      'Breaking down requestAnimationFrame loops, scroll progress ratios (0 to 1), 3D perspective parallax, and SVG stroke-dashoffset drawing.',
    body: 'Placeholder entry: Once you read through the walkthrough of this website, turn your own notes into a real post here—explaining something in your own words is the fastest way to lock in JavaScript fundamentals.',
  },
  {
    id: 'rambling-04',
    index: '04',
    date: 'Draft · 04',
    readTime: '2 min',
    title: 'Things I want to build before turning 20',
    excerpt:
      'A short running checklist of tools, tiny games, CLI utilities, and open-source experiments.',
    body: 'Placeholder entry: Keep a living list here—check items off as you build them, and link each finished bullet straight back to the "What I\'ve built" section above.',
  },
];

/**
 * Curated Spider-Man quotes cycled interactively by clicking the 3D Spider-Man bust
 * or quote underneath "Some of my ramblings".
 */
export const SPIDERMAN_TAGLINE = "He deploys webs just like me, what's not to love?";

export const SPIDERMAN_QUOTES = [
  'With great power, there must also come great responsibility.',
  'Anyone can wear the mask. You could wear the mask.',
  "That's all it is — a leap of faith.",
  'When you help someone, you help everyone.',
  "Nah, I'mma do my own thing.",
  'You have to think about saving one person, not the whole world at once.',
  'No matter how many hits I take, I always find a way to come back.',
  "Sometimes, to do what's right, we have to be steady and give up the thing we want the most.",
  "I believe there's a hero in all of us, that keeps us honest and gives us strength.",
  'When you can do the things that I can, and the bad things happen, they happen because of you.',
];
