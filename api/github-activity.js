/**
 * Vercel Serverless API Route — /api/github-activity
 *
 * Fetches real public GitHub telemetry for Siddharth29107 server-side and caches it at
 * the Vercel Edge (5 min fresh / 15 min stale-while-revalidate) so visitors never hit
 * GitHub's unauthenticated client-IP rate limit.
 */

const GH_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'siddharth-kaushal-portfolio',
};

if (process.env.GITHUB_TOKEN) {
  GH_HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

function build14DayHistogram(events, fallbackCommits = []) {
  const days = [];
  const countByDate = new Map();

  // Anchor window to GitHub's server clock (latest event or commit committer date) or UTC today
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

  // If GitHub /events/public lags or omits commit payloads, count real commits directly
  if (total === 0 && Array.isArray(fallbackCommits) && fallbackCommits.length) {
    for (const c of fallbackCommits) {
      const iso = c?.commit?.committer?.date || c?.commit?.author?.date;
      if (!iso) continue;
      const key = String(iso).slice(0, 10);
      if (countByDate.has(key)) {
        countByDate.set(key, countByDate.get(key) + 1);
      }
    }
    total = [...countByDate.values()].reduce((a, b) => a + b, 0);
  }

  return days.map((d) => ({
    date: d.date,
    count: countByDate.get(d.date) || 0,
  }));
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: GH_HEADERS });
  if (!res.ok) return null;
  return res.json();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const rawUser =
    typeof req.query?.user === 'string' && req.query.user.trim()
      ? req.query.user.trim()
      : 'Siddharth29107';
  const user = rawUser.replace(/[^a-zA-Z0-9-]/g, '') || 'Siddharth29107';
  const enc = encodeURIComponent(user);

  try {
    const [profileRes, reposRes, eventsRes] = await Promise.allSettled([
      fetchJson(`https://api.github.com/users/${enc}`),
      fetchJson(`https://api.github.com/users/${enc}/repos?sort=pushed&per_page=10`),
      fetchJson(`https://api.github.com/users/${enc}/events/public?per_page=40`),
    ]);

    const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
    const repos =
      reposRes.status === 'fulfilled' && Array.isArray(reposRes.value) ? reposRes.value : [];
    const events =
      eventsRes.status === 'fulfilled' && Array.isArray(eventsRes.value) ? eventsRes.value : [];

    const ownRepos = repos.filter((r) => !r.fork);
    const repoPool = ownRepos.length ? ownRepos : repos;
    const latestRepo = repoPool[0] || null;

    // Extract top languages from real repos
    const langScores = new Map();
    for (const r of repoPool) {
      if (r?.language) {
        langScores.set(r.language, (langScores.get(r.language) || 0) + 1);
      }
    }
    const languages = [...langScores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([lang]) => lang);

    // Find latest commit from public PushEvents first
    let latestCommit = null;
    for (const ev of events) {
      if (ev?.type === 'PushEvent') {
        const commits = Array.isArray(ev.payload?.commits) ? ev.payload.commits : [];
        const headCommit = commits[commits.length - 1];
        const repoFull = ev.repo?.name || `${user}/${latestRepo?.name || 'homepage'}`;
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

    // Query recent commits on latest pushed repo so message, SHA, and 14-day counts are always accurate
    let repoCommits = [];
    if (latestRepo?.name) {
      try {
        const commits = await fetchJson(
          `https://api.github.com/repos/${enc}/${encodeURIComponent(latestRepo.name)}/commits?per_page=15`
        );
        if (Array.isArray(commits)) {
          repoCommits = commits;
          if (!latestCommit && commits[0]?.commit?.message) {
            const top = commits[0];
            latestCommit = {
              repo: latestRepo.name,
              repoFull: latestRepo.full_name || `${user}/${latestRepo.name}`,
              message: String(top.commit.message).split('\n')[0].trim(),
              sha: String(top.sha || '').slice(0, 7),
              pushedAt: top.commit?.committer?.date || top.commit?.author?.date || latestRepo.pushed_at,
              url: top.html_url || latestRepo.html_url,
            };
          }
        }
      } catch {
        // leave empty
      }
    }

    const dailyActivity = build14DayHistogram(events, repoCommits);
    const finalRecentCount = dailyActivity.reduce((sum, d) => sum + d.count, 0);

    return res.status(200).json({
      live: Boolean(profile || latestRepo || latestCommit),
      username: profile?.login || user,
      profileUrl: profile?.html_url || `https://github.com/${user}`,
      publicRepos: typeof profile?.public_repos === 'number' ? profile.public_repos : repoPool.length,
      followers: typeof profile?.followers === 'number' ? profile.followers : 0,
      latestRepo: latestRepo
        ? {
            name: latestRepo.name,
            fullName: latestRepo.full_name || `${user}/${latestRepo.name}`,
            url: latestRepo.html_url || `https://github.com/${user}/${latestRepo.name}`,
            language: latestRepo.language || '',
            pushedAt: latestRepo.pushed_at || '',
          }
        : null,
      latestCommit,
      languages,
      dailyActivity,
      recentCount: finalRecentCount,
      fetchedAt: new Date().toISOString(),
    });
  } catch {
    return res.status(200).json({
      live: false,
      username: user,
      profileUrl: `https://github.com/${user}`,
      publicRepos: null,
      followers: 0,
      latestRepo: null,
      latestCommit: null,
      languages: ['JavaScript', 'CSS', 'HTML'],
      dailyActivity: build14DayHistogram([]),
      recentCount: 0,
      fetchedAt: new Date().toISOString(),
    });
  }
}
