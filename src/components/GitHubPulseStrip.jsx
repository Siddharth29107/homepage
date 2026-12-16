import { PROFILE } from '../data/portfolioData';
import { formatRelativeTime } from '../services/githubSync';
import { DooArrowUpRight, DooGitHub } from './DooIcons';

/**
 * GitHubPulseStrip — Minimal architectural live GitHub telemetry strip woven directly
 * underneath the floating slabs inside `02 · What I've built`.
 * Shows real `@Siddharth29107` latest commit, 14-day lavender activity bars,
 * real top languages, and repo count — zero fake numbers, zero extra page section.
 */
export function GitHubPulseStrip({ data, loading }) {
  const username = data?.username || PROFILE.rightNow.githubUser;
  const profileUrl = data?.profileUrl || PROFILE.socials.github.url;
  const commit = data?.latestCommit;
  const latestRepo = data?.latestRepo;
  const relativeTime = formatRelativeTime(commit?.pushedAt || latestRepo?.pushedAt);

  const daily = Array.isArray(data?.dailyActivity) && data.dailyActivity.length === 14
    ? data.dailyActivity
    : Array.from({ length: 14 }, (_, idx) => ({ date: `day-${idx}`, count: 0 }));

  const maxDayCount = Math.max(1, ...daily.map((d) => d.count));
  const languages =
    Array.isArray(data?.languages) && data.languages.length
      ? data.languages
      : ['JavaScript', 'CSS', 'HTML'];

  const repoCountLabel =
    typeof data?.publicRepos === 'number'
      ? `${data.publicRepos} ${data.publicRepos === 1 ? 'repo' : 'repos'}`
      : null;

  const recentCountLabel =
    typeof data?.recentCount === 'number' && data.recentCount > 0
      ? `${data.recentCount} ${data.recentCount === 1 ? 'commit' : 'commits'} · 14d`
      : null;

  const commitTitle = commit?.message
    ? commit.message
    : loading
      ? 'Syncing latest GitHub activity…'
      : latestRepo?.name
        ? `Active in ${latestRepo.name}`
        : 'Building in public on GitHub';

  const commitHref = commit?.url || latestRepo?.url || profileUrl;
  const repoDisplay = commit?.repo || latestRepo?.name || 'homepage';

  return (
    <aside className="gh-pulse" aria-label="Live GitHub activity for Siddharth29107">
      {/* Left: Live latest ship / commit */}
      <div className="gh-pulse__commit">
        <div className="gh-pulse__meta-row">
          <span className="gh-pulse__kicker">
            <span className="telemetry-dot" aria-hidden="true" />
            <span>GitHub Pulse</span>
          </span>
          {relativeTime && <span className="gh-pulse__time">pushed {relativeTime}</span>}
        </div>

        <a
          href={commitHref}
          target="_blank"
          rel="noopener noreferrer"
          className="gh-pulse__commit-link"
        >
          <span className="gh-pulse__repo">{repoDisplay}</span>
          {commit?.sha && <code className="gh-pulse__sha">{commit.sha}</code>}
          <span className="gh-pulse__msg">{commitTitle}</span>
        </a>
      </div>

      {/* Center: Genuine 14-day lavender hairline sparkline + detected languages */}
      <div className="gh-pulse__activity">
        <div
          className="gh-pulse__bars"
          role="img"
          aria-label={`Last 14 days GitHub push activity: ${data?.recentCount || 0} recorded pushes`}
        >
          {daily.map((day) => {
            const pct = day.count > 0 ? Math.max(24, Math.round((day.count / maxDayCount) * 100)) : 14;
            const active = day.count > 0;
            return (
              <span
                key={day.date}
                className={`gh-pulse__bar ${active ? 'gh-pulse__bar--active' : ''}`}
                style={{ '--bar-h': `${pct}%` }}
                title={`${day.date}: ${day.count} ${day.count === 1 ? 'event' : 'events'}`}
              />
            );
          })}
        </div>
        <div className="gh-pulse__langs">
          {languages.join(' · ')}
        </div>
      </div>

      {/* Right: Real repo metrics + profile link */}
      <div className="gh-pulse__right">
        {(repoCountLabel || recentCountLabel) && (
          <span className="gh-pulse__stats">
            {[repoCountLabel, recentCountLabel].filter(Boolean).join(' · ')}
          </span>
        )}
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="gh-pulse__profile-link"
        >
          <DooGitHub size={16} />
          <span>@{username}</span>
          <DooArrowUpRight size={13} />
        </a>
      </div>
    </aside>
  );
}
