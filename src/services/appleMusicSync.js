/**
 * Apple Music "Last Played" Sync Service
 *
 * Resilient multi-tier resolver designed for both desktop AND mobile (iOS Safari / Chrome):
 * 1. Same-origin Vercel API (`/api/last-played`) — server-side ListenBrainz + Apple Music lookup,
 *    never blocked by iOS Safari tracking prevention or cross-origin JSONP restrictions.
 * 2. Direct client-side ListenBrainz + Apple Music Track ID / multi-storefront (US & IN) lookup
 *    using native fetch() with automatic JSONP fallback (for local Vite dev).
 * 3. Instant localStorage hydration cache so mobile always has cover art + playable 30s `.m4a`
 *    ready immediately on tap while refreshing in the background.
 */

const STORAGE_PINNED_TRACK = 'sid_apple_music_pinned_v1';
const STORAGE_CACHED_TRACK = 'sid_apple_music_cached_v2';
const STORAGE_LB_USER = 'sid_listenbrainz_user_v1';

function upgradeArtworkUrl(url, size = 600) {
  if (!url) return '';
  return url
    .replace(/\{w\}x\{h\}/g, `${size}x${size}`)
    .replace(/\d+x\d+bb\.(jpg|png|webp)/i, `${size}x${size}bb.$1`);
}

function cleanQuery(text) {
  return String(text || '')
    .replace(/\s*\([^)]*\)/g, ' ')
    .replace(/\s*\[[^\]]*\]/g, ' ')
    .replace(/\s+feat\.?.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractAppleTrackId(meta) {
  const rels = meta?.mbid_mapping?.url_rels || [];
  for (const rel of rels) {
    const url = rel?.url || '';
    if (url.includes('music.apple.com')) {
      const m = url.match(/(?:\/song\/|[?&]i=)(\d+)/);
      if (m?.[1]) return m[1];
    }
  }
  return '';
}

function mapItunesItems(rawResults = []) {
  return rawResults.map((item) => ({
    id: String(item.trackId || `${item.trackName}-${item.artistName}`),
    title: item.trackName || 'Unknown Track',
    artist: item.artistName || 'Unknown Artist',
    album: item.collectionName || '',
    artwork: upgradeArtworkUrl(item.artworkUrl100 || item.artworkUrl60, 600),
    previewUrl: item.previewUrl || '',
    appleMusicUrl: item.trackViewUrl || 'https://music.apple.com',
    source: 'Apple Music',
  }));
}

function pickBestWithPreview(items, title, artist) {
  if (!Array.isArray(items) || !items.length) return null;
  const normTitle = cleanQuery(title).toLowerCase();
  const normArtist = cleanQuery(artist).toLowerCase();
  const withPreview = items.filter((i) => Boolean(i.previewUrl));
  const pool = withPreview.length ? withPreview : items;

  const exact = pool.find((i) => {
    const it = cleanQuery(i.title).toLowerCase();
    const ia = cleanQuery(i.artist).toLowerCase();
    return (
      (it.includes(normTitle) || normTitle.includes(it)) &&
      (ia.includes(normArtist) || normArtist.includes(ia))
    );
  });

  return exact || pool[0];
}

function loadItunesJsonp(endpointUrl) {
  return new Promise((resolve, reject) => {
    const callbackName = `__itunesCb_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      try {
        delete window[callbackName];
      } catch {
        window[callbackName] = undefined;
      }
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('iTunes JSONP timed out'));
    }, 6500);

    window[callbackName] = (payload) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(mapItunesItems(payload?.results || []));
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      reject(new Error('iTunes JSONP load error'));
    };

    const sep = endpointUrl.includes('?') ? '&' : '?';
    script.src = `${endpointUrl}${sep}callback=${callbackName}`;
    script.async = true;
    document.head.appendChild(script);
  });
}

async function queryItunesEndpoint(endpointUrl) {
  // Try native CORS fetch first (much faster & more reliable on iOS Safari), fallback to JSONP
  try {
    const controller = new AbortController();
    const t = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(endpointUrl, { signal: controller.signal });
    window.clearTimeout(t);
    if (res.ok) {
      const payload = await res.json();
      return mapItunesItems(payload?.results || []);
    }
  } catch {
    // fall through to JSONP
  }
  return loadItunesJsonp(endpointUrl);
}

/**
 * Search Apple Music catalog (native fetch -> JSONP fallback, scanning multiple hits for previewUrl).
 */
export async function searchAppleMusicCatalog(term, limit = 6, country = 'US') {
  if (!term || !term.trim()) return [];
  const params = new URLSearchParams({
    term: term.trim(),
    media: 'music',
    entity: 'song',
    country,
    limit: String(limit),
  });
  return queryItunesEndpoint(`https://itunes.apple.com/search?${params.toString()}`);
}

/**
 * Resolve exact track preview & artwork via Apple Track ID or multi-storefront search.
 */
export async function findTrackPreview(title, artist = '', appleTrackId = '') {
  if (appleTrackId) {
    for (const country of ['US', 'IN']) {
      try {
        const items = await queryItunesEndpoint(
          `https://itunes.apple.com/lookup?id=${encodeURIComponent(appleTrackId)}&country=${country}`
        );
        const withClip = items.find((i) => Boolean(i.previewUrl));
        if (withClip) return withClip;
      } catch {
        // continue
      }
    }
  }

  const queries = [
    `${title} ${artist}`.trim(),
    `${cleanQuery(title)} ${cleanQuery(artist)}`.trim(),
    cleanQuery(title),
  ].filter((q, idx, arr) => q && arr.indexOf(q) === idx);

  for (const country of ['US', 'IN']) {
    for (const q of queries) {
      try {
        const hits = await searchAppleMusicCatalog(q, 8, country);
        const best = pickBestWithPreview(hits, title, artist);
        if (best?.previewUrl) return best;
      } catch {
        // try next query / storefront
      }
    }
  }
  return null;
}

/**
 * Tier 0 (Production Vercel): Same-origin serverless proxy `/api/last-played`.
 * Guarantees mobile Safari never hits third-party JSONP or CORS failures.
 */
async function fetchFromSameOriginApi(username) {
  const qs = username ? `?user=${encodeURIComponent(username)}` : '';
  const res = await fetch(`/api/last-played${qs}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) return null;
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) return null;
  const data = await res.json();
  if (!data?.title) return null;
  return data;
}

/**
 * Tier 1: Direct Apple Music API (`v1/me/recent/played/tracks`) if MusicKit tokens exist in `.env`.
 */
async function fetchFromAppleMusicKit() {
  const devToken = import.meta.env.VITE_APPLE_MUSIC_DEV_TOKEN;
  const userToken = import.meta.env.VITE_APPLE_MUSIC_USER_TOKEN;
  if (!devToken || !userToken) return null;

  const res = await fetch(
    'https://api.music.apple.com/v1/me/recent/played/tracks?limit=1',
    {
      headers: {
        Authorization: `Bearer ${devToken}`,
        'Music-User-Token': userToken,
      },
    }
  );

  if (!res.ok) return null;
  const json = await res.json();
  const item = json?.data?.[0]?.attributes;
  if (!item) return null;

  return {
    id: json.data[0].id || item.name,
    title: item.name,
    artist: item.artistName,
    album: item.albumName || '',
    artwork: upgradeArtworkUrl(item.artwork?.url, 600),
    previewUrl: item.previews?.[0]?.url || '',
    appleMusicUrl: item.url || 'https://music.apple.com',
    isNowPlaying: false,
    source: 'Apple Music Live',
  };
}

/**
 * Tier 2: Free Open-Source ListenBrainz -> Apple Music Bridge (NO API KEY REQUIRED!)
 */
export async function fetchFromListenBrainz(username) {
  const cleanUser = (username || '').trim();
  if (!cleanUser) return null;

  const encoded = encodeURIComponent(cleanUser);
  let meta = null;
  let isNowPlaying = false;

  try {
    const nowRes = await fetch(`https://api.listenbrainz.org/1/user/${encoded}/playing-now`);
    if (nowRes.ok) {
      const nowData = await nowRes.json();
      const first = nowData?.payload?.listens?.[0];
      if (first?.track_metadata?.track_name) {
        meta = first.track_metadata;
        isNowPlaying = true;
      }
    }
  } catch {
    // ignore transient playing-now error and check recent listens
  }

  if (!meta) {
    const recentRes = await fetch(
      `https://api.listenbrainz.org/1/user/${encoded}/listens?count=1`
    );
    if (recentRes.status === 404) {
      throw new Error(`ListenBrainz user "${cleanUser}" not found.`);
    }
    if (!recentRes.ok) {
      throw new Error('Could not reach ListenBrainz API.');
    }
    const recentData = await recentRes.json();
    const first = recentData?.payload?.listens?.[0];
    if (!first?.track_metadata?.track_name) return null;
    meta = first.track_metadata;
  }

  const title = meta.track_name || 'Unknown Track';
  const artist = meta.artist_name || 'Unknown Artist';
  const album = meta.release_name || '';
  const appleTrackId = extractAppleTrackId(meta);

  const matched = await findTrackPreview(title, artist, appleTrackId);

  return {
    id: matched?.id || `${title}-${artist}`,
    title: matched?.title || title,
    artist: matched?.artist || artist,
    album: matched?.album || album,
    artwork: matched?.artwork || '',
    previewUrl: matched?.previewUrl || '',
    appleMusicUrl:
      matched?.appleMusicUrl ||
      `https://music.apple.com/search?term=${encodeURIComponent(`${title} ${artist}`)}`,
    isNowPlaying,
    source: isNowPlaying ? 'Now Playing · Apple Music' : 'Last Played · Apple Music',
  };
}

export function loadSavedListenBrainzUser(defaultUser = '') {
  const envUser = (import.meta.env.VITE_LISTENBRAINZ_USER || '').trim();
  if (envUser) return { user: envUser, locked: true };
  if (defaultUser) return { user: defaultUser.trim(), locked: true };

  try {
    return { user: (localStorage.getItem(STORAGE_LB_USER) || '').trim(), locked: false };
  } catch {
    return { user: '', locked: false };
  }
}

export function saveListenBrainzUser(user) {
  try {
    const clean = (user || '').trim();
    if (!clean) localStorage.removeItem(STORAGE_LB_USER);
    else localStorage.setItem(STORAGE_LB_USER, clean);
  } catch {
    // ignore
  }
}

export function savePinnedTrack(track) {
  try {
    localStorage.setItem(STORAGE_PINNED_TRACK, JSON.stringify(track));
  } catch {
    // ignore
  }
}

export function loadPinnedTrack() {
  try {
    const raw = localStorage.getItem(STORAGE_PINNED_TRACK);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function loadCachedTrack() {
  try {
    const raw = localStorage.getItem(STORAGE_CACHED_TRACK);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed?.title ? parsed : null;
  } catch {
    return null;
  }
}

export function saveCachedTrack(track) {
  if (!track?.title || !track?.previewUrl) return;
  try {
    localStorage.setItem(STORAGE_CACHED_TRACK, JSON.stringify(track));
  } catch {
    // ignore
  }
}

/**
 * Resolves the active Last Played Apple Music track in resilient priority order.
 */
export async function resolveLastPlayedTrack(
  defaultQuery,
  fallbackTrack,
  configuredListenBrainzUser = ''
) {
  const { user: lbUser } = loadSavedListenBrainzUser(configuredListenBrainzUser);

  // 1. Same-origin Vercel serverless API in production (100% reliable on iOS Safari & mobile)
  if (!import.meta.env.DEV) {
    try {
      const apiTrack = await fetchFromSameOriginApi(lbUser);
      if (apiTrack?.previewUrl) {
        saveCachedTrack(apiTrack);
        return apiTrack;
      }
      if (apiTrack?.title) {
        const enriched = await findTrackPreview(apiTrack.title, apiTrack.artist);
        const merged = enriched?.previewUrl
          ? { ...apiTrack, ...enriched, source: apiTrack.source }
          : apiTrack;
        if (merged.previewUrl) saveCachedTrack(merged);
        return merged;
      }
    } catch {
      // fall through to client-side ListenBrainz -> iTunes resolver
    }
  }

  // 2. Direct Apple MusicKit API (if env tokens exist)
  try {
    const mkTrack = await fetchFromAppleMusicKit();
    if (mkTrack) {
      if (mkTrack.previewUrl) saveCachedTrack(mkTrack);
      return mkTrack;
    }
  } catch {
    // fall through
  }

  // 3. Direct client-side ListenBrainz -> multi-storefront Apple Music lookup
  if (lbUser) {
    try {
      const lbTrack = await fetchFromListenBrainz(lbUser);
      if (lbTrack) {
        if (lbTrack.previewUrl) saveCachedTrack(lbTrack);
        return lbTrack;
      }
    } catch {
      // fall through
    }
  }

  // 4. Previously cached or pinned playable track
  const cached = loadCachedTrack();
  if (cached?.previewUrl) return cached;

  const pinned = loadPinnedTrack();
  if (pinned?.title) return pinned;

  // 5. Default Apple Music song lookup
  try {
    const results = await searchAppleMusicCatalog(defaultQuery, 6, 'US');
    const hit = results.find((r) => Boolean(r.previewUrl)) || results[0];
    if (hit) {
      const resolved = { ...hit, source: 'Apple Music' };
      if (resolved.previewUrl) saveCachedTrack(resolved);
      return resolved;
    }
  } catch {
    // fall through
  }

  return fallbackTrack;
}
