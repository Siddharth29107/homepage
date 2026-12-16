/**
 * Apple Music "Last Played" Sync Service
 *
 * Supports:
 * 1. ListenBrainz -> Apple Music Bridge (100% FREE, open-source, NO API key needed to read!)
 *    Reads `playing-now` and `listens?count=1` from `api.listenbrainz.org` and enriches
 *    with official Apple Music HD 600x600 cover art + playable 30s `.m4a` preview via iTunes Search.
 * 2. Direct Apple MusicKit API (`api.music.apple.com/v1/me/recent/played/tracks`) if env tokens exist.
 * 3. Instant Apple Music catalog sync via Apple's public iTunes Search API (JSONP — zero CORS issues).
 */

const STORAGE_PINNED_TRACK = 'sid_apple_music_pinned_v1';
const STORAGE_LB_USER = 'sid_listenbrainz_user_v1';

/**
 * Upgrades Apple's default 100x100 artwork URL to crisp 600x600 retina cover art.
 */
function upgradeArtworkUrl(url, size = 600) {
  if (!url) return '';
  return url
    .replace(/\{w\}x\{h\}/g, `${size}x${size}`)
    .replace(/\d+x\d+bb\.(jpg|png|webp)/i, `${size}x${size}bb.$1`);
}

/**
 * JSONP fetch against Apple's public iTunes Search API.
 * Works natively in every browser (localhost & deployed static sites) without CORS errors.
 */
export function searchAppleMusicCatalog(term, limit = 5) {
  return new Promise((resolve, reject) => {
    if (!term || !term.trim()) {
      resolve([]);
      return;
    }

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
      reject(new Error('iTunes Search timed out'));
    }, 6500);

    window[callbackName] = (payload) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();

      const results = (payload?.results || []).map((item) => ({
        id: String(item.trackId || `${item.trackName}-${item.artistName}`),
        title: item.trackName || 'Unknown Track',
        artist: item.artistName || 'Unknown Artist',
        album: item.collectionName || '',
        artwork: upgradeArtworkUrl(item.artworkUrl100 || item.artworkUrl60, 600),
        previewUrl: item.previewUrl || '',
        appleMusicUrl: item.trackViewUrl || 'https://music.apple.com',
        source: 'Apple Music',
      }));

      resolve(results);
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      reject(new Error('Failed to load iTunes Search JSONP'));
    };

    const params = new URLSearchParams({
      term: term.trim(),
      media: 'music',
      entity: 'song',
      limit: String(limit),
      callback: callbackName,
    });

    script.src = `https://itunes.apple.com/search?${params.toString()}`;
    script.async = true;
    document.head.appendChild(script);
  });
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
 * Checks `/playing-now` first; falls back to `/listens?count=1`; then resolves official
 * Apple Music HD 600x600 cover art + playable 30s `.m4a` preview via iTunes Search.
 */
export async function fetchFromListenBrainz(username) {
  const cleanUser = (username || '').trim();
  if (!cleanUser) return null;

  const encoded = encodeURIComponent(cleanUser);
  let meta = null;
  let isNowPlaying = false;

  // 1. Check live "playing-now" first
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

  // 2. Otherwise fetch most recent completed listen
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

  // 3. Enrich with official Apple Music HD artwork & playable 30s .m4a preview
  let matched = null;
  try {
    const hits = await searchAppleMusicCatalog(`${title} ${artist}`, 1);
    matched = hits[0] || null;
  } catch {
    matched = null;
  }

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

/**
 * Resolves the active Last Played Apple Music track in priority order:
 * 1. Direct Apple MusicKit API (if env tokens exist)
 * 2. Live ListenBrainz account (free, zero API key needed!)
 * 3. User-pinned Apple Music song from localStorage
 * 4. Default Apple Music song fetched live from iTunes Search API
 */
export async function resolveLastPlayedTrack(
  defaultQuery,
  fallbackTrack,
  configuredListenBrainzUser = ''
) {
  try {
    const mkTrack = await fetchFromAppleMusicKit();
    if (mkTrack) return mkTrack;
  } catch {
    // fall through
  }

  const { user: lbUser } = loadSavedListenBrainzUser(configuredListenBrainzUser);
  if (lbUser) {
    try {
      const lbTrack = await fetchFromListenBrainz(lbUser);
      if (lbTrack) return lbTrack;
    } catch {
      // fall through
    }
  }

  const pinned = loadPinnedTrack();
  if (pinned && pinned.title) return pinned;

  try {
    const results = await searchAppleMusicCatalog(defaultQuery, 1);
    if (results[0]) {
      return { ...results[0], source: 'Apple Music' };
    }
  } catch {
    // fall through
  }

  return fallbackTrack;
}
