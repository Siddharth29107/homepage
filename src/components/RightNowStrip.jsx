import { PROFILE } from '../data/portfolioData';
import { formatRelativeTime } from '../services/githubSync';
import { DooArrowUpRight } from './DooIcons';

/**
 * RightNowStrip — Compact, borderless Swiss editorial status ledger woven directly
 * into the base of `01 · About me` (no extra page section, zero visual bloat).
 * - `BUILDING` updates live from Siddharth's latest pushed GitHub repo
 * - `LISTENING` auto-syncs live from the Apple Music Vinyl card (ListenBrainz -> Apple Music)
 */
export function RightNowStrip({ liveTrack, githubData }) {
  const now = new Date();
  const monthStamp = now
    .toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    .replace(' ', " '");

  const latestRepo = githubData?.latestRepo;
  const repoWhen = formatRelativeTime(githubData?.latestCommit?.pushedAt || latestRepo?.pushedAt);

  const hasLiveSong =
    liveTrack?.title && !String(liveTrack.title).toLowerCase().includes('syncing');
  const songTitle = hasLiveSong ? liveTrack.title : 'Pink + White';
  const songArtist = hasLiveSong ? liveTrack.artist : 'Frank Ocean';
  const songHref = liveTrack?.appleMusicUrl || PROFILE.appleMusic.fallbackTrack.appleMusicUrl;

  return (
    <div className="now-ledger" aria-label="What Siddharth is doing right now">
      <div className="now-ledger__head">
        <span className="now-ledger__tag">
          <span className="telemetry-dot" aria-hidden="true" />
          <span>Right now</span>
        </span>
        <span className="now-ledger__stamp">
          {PROFILE.rightNow.locationTag} · {monthStamp}
        </span>
      </div>

      <dl className="now-ledger__grid">
        <div className="now-ledger__cell">
          <dt className="now-ledger__label">Building</dt>
          <dd className="now-ledger__value">
            {latestRepo?.url ? (
              <a
                href={latestRepo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="now-ledger__link"
              >
                <span className="now-ledger__primary">{latestRepo.name}</span>
                <DooArrowUpRight size={13} />
              </a>
            ) : (
              <span className="now-ledger__primary">{PROFILE.rightNow.buildingFallback}</span>
            )}
            <span className="now-ledger__sub">
              {repoWhen ? `pushed ${repoWhen}` : 'shipping on GitHub'}
            </span>
          </dd>
        </div>

        <div className="now-ledger__cell">
          <dt className="now-ledger__label">Learning</dt>
          <dd className="now-ledger__value">
            <span className="now-ledger__primary">{PROFILE.rightNow.learning}</span>
            <span className="now-ledger__sub">systems &amp; interactive UI</span>
          </dd>
        </div>

        <div className="now-ledger__cell">
          <dt className="now-ledger__label">
            {liveTrack?.isNowPlaying ? 'Listening · Live' : 'Listening'}
          </dt>
          <dd className="now-ledger__value">
            <a
              href={songHref}
              target="_blank"
              rel="noopener noreferrer"
              className="now-ledger__link"
            >
              <span className="now-ledger__primary now-ledger__primary--italic">{songTitle}</span>
              <DooArrowUpRight size={13} />
            </a>
            <span className="now-ledger__sub">{songArtist}</span>
          </dd>
        </div>

        <div className="now-ledger__cell">
          <dt className="now-ledger__label">Studying</dt>
          <dd className="now-ledger__value">
            <span className="now-ledger__primary">{PROFILE.rightNow.studying}</span>
            <span className="now-ledger__sub">{PROFILE.age} · undergraduate</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
