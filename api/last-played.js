/**
 * Vercel Serverless API Route — /api/last-played
 *
 * Runs server-side on Vercel so iOS Safari / mobile browsers NEVER get blocked by
 * cross-origin JSONP filters, tracking prevention, or slow double-hops.
 * 1. Reads ListenBrainz (/playing-now -> /listens?count=1)
 * 2. Resolves official Apple Music HD artwork + guaranteed playable 30s .m4a preview
 *    using exact Apple Music track ID lookup first, then multi-storefront (US/IN) search.
 */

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

function normalizeItunesItem(item) {
  if (!item) return null;
  return {
    id: String(item.trackId || `${item.trackName}-${item.artistName}`),
    title: item.trackName || 'Unknown Track',
    artist: item.artistName || 'Unknown Artist',
    album: item.collectionName || '',
    artwork: upgradeArtworkUrl(item.artworkUrl100 || item.artworkUrl60, 600),
    previewUrl: item.previewUrl || '',
    appleMusicUrl: item.trackViewUrl || 'https://music.apple.com',
  };
}

function pickBestMatch(results, title, artist) {
  if (!Array.isArray(results) || results.length === 0) return null;
  const normTitle = cleanQuery(title).toLowerCase();
  const normArtist = cleanQuery(artist).toLowerCase();

  // Prefer an exact artist+title match that HAS a playable 30s previewUrl
  const withPreview = results.filter((r) => Boolean(r?.previewUrl));
  const pool = withPreview.length ? withPreview : results;

  const exact = pool.find((r) => {
    const rt = cleanQuery(r.trackName).toLowerCase();
    const ra = cleanQuery(r.artistName).toLowerCase();
    return (
      (rt.includes(normTitle) || normTitle.includes(rt)) &&
      (ra.includes(normArtist) || normArtist.includes(ra))
    );
  });

  return normalizeItunesItem(exact || pool[0]);
}

async function resolveItunesMetadata(title, artist, appleTrackId = '') {
  // 1. Direct Apple Music track ID lookup (fastest & 100% exact!)
  if (appleTrackId) {
    for (const country of ['US', 'IN']) {
      try {
        const res = await fetch(
          `https://itunes.apple.com/lookup?id=${encodeURIComponent(appleTrackId)}&country=${country}`
        );
        if (res.ok) {
          const data = await res.json();
          const hit = (data?.results || []).find((r) => r.wrapperType === 'track' && r.previewUrl);
          if (hit) return normalizeItunesItem(hit);
        }
      } catch {
        // try next storefront
      }
    }
  }

  // 2. Multi-query, multi-storefront search scanning top 8 results for a valid previewUrl
  const queries = [
    `${title} ${artist}`.trim(),
    `${cleanQuery(title)} ${cleanQuery(artist)}`.trim(),
    cleanQuery(title),
  ].filter((q, idx, arr) => q && arr.indexOf(q) === idx);

  for (const country of ['US', 'IN']) {
    for (const term of queries) {
      try {
        const params = new URLSearchParams({
          term,
          media: 'music',
          entity: 'song',
          country,
          limit: '8',
        });
        const res = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          const best = pickBestMatch(data?.results || [], title, artist);
          if (best?.previewUrl) return best;
        }
      } catch {
        // continue fallback chain
      }
    }
  }

  return null;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const rawUser =
    typeof req.query?.user === 'string' && req.query.user.trim()
      ? req.query.user.trim()
      : process.env.VITE_LISTENBRAINZ_USER || 'Siddharth29';

  const encoded = encodeURIComponent(rawUser);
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
    // fallback to recent listens
  }

  if (!meta) {
    try {
      const recentRes = await fetch(
        `https://api.listenbrainz.org/1/user/${encoded}/listens?count=1`
      );
      if (recentRes.ok) {
        const recentData = await recentRes.json();
        const first = recentData?.payload?.listens?.[0];
        if (first?.track_metadata?.track_name) {
          meta = first.track_metadata;
        }
      }
    } catch {
      // handled below
    }
  }

  const title = meta?.track_name || 'Pink + White';
  const artist = meta?.artist_name || 'Frank Ocean';
  const album = meta?.release_name || '';
  const appleTrackId = extractAppleTrackId(meta);

  const matched = await resolveItunesMetadata(title, artist, appleTrackId);

  return res.status(200).json({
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
  });
}
