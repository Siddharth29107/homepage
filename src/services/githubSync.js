/**
 * Live GitHub Activity Sync for Siddharth Kaushal (@Siddharth29107)
 *
 * - Production (Vercel): calls same-origin `/api/github-activity` (Edge-cached 5m, zero rate limits)
 * - Local Vite dev: queries GitHub's public REST API directly so localhost preview matches prod
 * - Caches last successful response in localStorage (10m TTL) for instant render
 */

const STORAGE_KEY = 'sk_github_pulse_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const ts = Date.parse(isoString);
  if (Number.isNaN(ts)) return '';

  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  try {
    return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function loadCachedGitHubActivity() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data || !parsed?.savedAt) return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS * 6) return null; // allow stale display up to 1h
    return {
      data: parsed.data,
      isFresh: Date.now() - parsed.savedAt < CACHE_TTL_MS,
    };
  } catch {
    return null;
  }
}

function saveCachedGitHubActivity(data) {
  if (!data?.live) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ data, savedAt: Date.now() })
    );
  } catch {
    // ignore private browsing quota errors
  }
}

function build14DayHistogram(events, fallbackCommits = []) {
  const days = [];
  const countByDate = new Map();

  const anchorCandidates = [
    Date.now(),
    ...(events || []).slice(0, 3).map((e) => Date.parse(e?.created_at || '')),
    ...(fallbackCommits || []).slice(0, 3).map((c) => Date.parse(c?.commit?.committer?.date || '')),
  ].filter((ts) => Number.isFinite(ts));

  const latestEventTs = (events || [])
    .map((e) => Date.parse(e?.created_at || ''))
    .find((ts) => Number.isFinite(ts));
  const anchorTs = latestEventTs || Math.max(...anchorCandidates);
  const anchor = new Date(anchorTs);

  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(
      Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), anchor.getUTCDate() - i)
    );
    const key = d.toISOString().slice(0, 10);
    countByDate.set(key, 0);
    days.push({ date: key, count: 0 });
  }

  for (const ev of events || []) {
    if (!ev?.created_at) continue;
    const key = String(ev.created_at).slice(0, 10);
    if (!countByDate.has(key)) continue;

    let weight = 1;
    if (ev.type === 'PushEvent') {
      const size = ev.payload?.size || ev.payload?.commits?.length || 1;
      weight = Math.max(1, size);
    }
    countByDate.set(key, countByDate.get(key) + weight);
  }

  let total = [...countByDate.values()].reduce((a, b) => a + b, 0);

  if (total === 0 && Array.isArray(fallbackCommits) && fallbackCommits.length) {
    for (const c of fallbackCommits) {
      const iso = c?.commit?.committer?.date || c?.commit?.author?.date;
      if (!iso) continue;
      const key = String(iso).slice(0, 10);
      if (countByDate.has(key)) {
        countByDate.set(key, countByDate.get(key) + 1);
      }
    }
  }

  return days.map((d) => ({
    date: d.date,
    count: countByDate.get(d.date) || 0,
  }));
}

async function fetchFromVercelApi(username) {
  if (import.meta.env.DEV) return null;
  try {
    const res = await fetch(`/api/github-activity?user=${encodeURIComponent(username)}`);
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    const data = await res.json();
    return data?.username ? data : null;
  } catch {
    return null;
  }
}

async function fetchDirectFromGitHub(username) {
  const enc = encodeURIComponent(username);
  const headers = { Accept: 'application/vnd.github+json' };

  const safeJson = async (url) => {
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  };

  const [profile, reposRaw, eventsRaw] = await Promise.all([
    safeJson(`https://api.github.com/users/${enc}`),
    safeJson(`https://api.github.com/users/${enc}/repos?sort=pushed&per_page=10`),
    safeJson(`https://api.github.com/users/${enc}/events/public?per_page=40`),
  ]);

  const repos = Array.isArray(reposRaw) ? reposRaw : [];
  const events = Array.isArray(eventsRaw) ? eventsRaw : [];
  const ownRepos = repos.filter((r) => !r.fork);
  const repoPool = ownRepos.length ? ownRepos : repos;
  const latestRepo = repoPool[0] || null;

  const langScores = new Map();
  for (const r of repoPool) {
    if (r?.language) langScores.set(r.language, (langScores.get(r.language) || 0) + 1);
  }
  const languages = [...langScores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([lang]) => lang);

  let latestCommit = null;
  for (const ev of events) {
    if (ev?.type === 'PushEvent') {
      const commits = Array.isArray(ev.payload?.commits) ? ev.payload.commits : [];
      const headCommit = commits[commits.length - 1];
      const repoFull = ev.repo?.name || `${username}/${latestRepo?.name || 'homepage'}`;
      const repoShort = repoFull.includes('/') ? repoFull.split('/')[1] : repoFull;
      if (headCommit?.message) {
        const sha = String(headCommit.sha || ev.payload?.head || '').slice(0, 7);
        latestCommit = {
          repo: repoShort,
          repoFull,
          message: String(headCommit.message).split('\n')[0].trim(),
          sha,
          pushedAt: ev.created_at,
          url: sha
            ? `https://github.com/${repoFull}/commit/${headCommit.sha || sha}`
            : `https://github.com/${repoFull}`,
        };
        break;
      }
    }
  }

  let repoCommits = [];
  if (latestRepo?.name) {
    const commits = await safeJson(
      `https://api.github.com/repos/${enc}/${encodeURIComponent(latestRepo.name)}/commits?per_page=15`
    );
    if (Array.isArray(commits)) {
      repoCommits = commits;
      if (!latestCommit && commits[0]?.commit?.message) {
        const top = commits[0];
        latestCommit = {
          repo: latestRepo.name,
          repoFull: latestRepo.full_name || `${username}/${latestRepo.name}`,
          message: String(top.commit.message).split('\n')[0].trim(),
          sha: String(top.sha || '').slice(0, 7),
          pushedAt: top.commit?.committer?.date || top.commit?.author?.date || latestRepo.pushed_at,
          url: top.html_url || latestRepo.html_url,
        };
      }
    }
  }

  const dailyActivity = build14DayHistogram(events, repoCommits);

  return {
    live: Boolean(profile || latestRepo || latestCommit),
    username: profile?.login || username,
    profileUrl: profile?.html_url || `https://github.com/${username}`,
    publicRepos: typeof profile?.public_repos === 'number' ? profile.public_repos : repoPool.length,
    followers: typeof profile?.followers === 'number' ? profile.followers : 0,
    latestRepo: latestRepo
      ? {
          name: latestRepo.name,
          fullName: latestRepo.full_name || `${username}/${latestRepo.name}`,
          url: latestRepo.html_url || `https://github.com/${username}/${latestRepo.name}`,
          language: latestRepo.language || '',
          pushedAt: latestRepo.pushed_at || '',
        }
      : null,
    latestCommit,
    languages,
    dailyActivity,
    recentCount: dailyActivity.reduce((sum, d) => sum + d.count, 0),
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchGitHubActivity(username = 'Siddharth29107') {
  const fromApi = await fetchFromVercelApi(username);
  if (fromApi?.live) {
    saveCachedGitHubActivity(fromApi);
    return fromApi;
  }

  const direct = await fetchDirectFromGitHub(username);
  if (direct?.live) {
    saveCachedGitHubActivity(direct);
    return direct;
  }

  const cached = loadCachedGitHubActivity();
  if (cached?.data) return cached.data;

  return {
    live: false,
    username,
    profileUrl: `https://github.com/${username}`,
    publicRepos: null,
    followers: 0,
    latestRepo: null,
    latestCommit: null,
    languages: ['JavaScript', 'CSS', 'HTML'],
    dailyActivity: build14DayHistogram([]),
    recentCount: 0,
    fetchedAt: new Date().toISOString(),
  };
}
