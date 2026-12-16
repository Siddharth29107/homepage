import { useCallback, useEffect, useRef, useState } from 'react';
import { PROFILE } from '../data/portfolioData';
import {
  fetchFromListenBrainz,
  findTrackPreview,
  loadCachedTrack,
  loadSavedListenBrainzUser,
  resolveLastPlayedTrack,
  saveListenBrainzUser,
  savePinnedTrack,
  searchAppleMusicCatalog,
} from '../services/appleMusicSync';
import { BlurIconSwap } from './BlurIconSwap';
import {
  DooArrowUpRight,
  DooClose,
  DooMusic,
  DooPause,
  DooPlay,
  DooSearch,
  DooSync,
} from './DooIcons';

/**
 * AppleMusicVinylCard — Aesthetic rounded "Last Played" pill-card with spinning
 * cover-art vinyl sitting right beside the Sun theme toggle.
 * - Syncs automatically every 30s with your ListenBrainz -> Apple Music account (100% free, no API key).
 * - Resolves official Apple Music HD cover art & playable 30s `.m4a` audio preview.
 */
export function AppleMusicVinylCard({ onTrackChange } = {}) {
  const [track, setTrack] = useState(
    () => loadCachedTrack() || PROFILE.appleMusic.fallbackTrack
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [audioNotice, setAudioNotice] = useState('');

  // Sync & Turntable popover state
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showLiveSetup, setShowLiveSetup] = useState(false);

  const configuredUser =
    (import.meta.env.VITE_LISTENBRAINZ_USER || PROFILE.appleMusic.listenBrainzUser || '').trim();
  const initialLb = loadSavedListenBrainzUser(configuredUser);
  const [lbUser, setLbUser] = useState(initialLb.user);
  const [syncStatus, setSyncStatus] = useState(
    initialLb.user ? `Synced · @${initialLb.user}` : ''
  );

  const audioRef = useRef(null);
  const rootRef = useRef(null);

  const refreshTrack = useCallback(
    async (silent = false) => {
      if (!silent) setIsLoading(true);
      try {
        const resolved = await resolveLastPlayedTrack(
          PROFILE.appleMusic.defaultSearchQuery,
          PROFILE.appleMusic.fallbackTrack,
          configuredUser
        );
        setTrack((prev) => {
          // Avoid restarting audio if the same song is still playing
          if (
            prev?.id &&
            resolved?.id &&
            prev.id === resolved.id &&
            prev.previewUrl === resolved.previewUrl
          ) {
            return { ...prev, isNowPlaying: resolved.isNowPlaying, source: resolved.source };
          }
          return resolved;
        });
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [configuredUser]
  );

  // Initial fetch + automatic 25s background polling + tab focus refresh
  useEffect(() => {
    refreshTrack(false);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshTrack(true);
      }
    }, 25000);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshTrack(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [refreshTrack]);

  // Share live synced track with parent (e.g., Right Now ledger in About me)
  useEffect(() => {
    onTrackChange?.(track);
  }, [track, onTrackChange]);

  // Keep HTML5 <audio> element synced with current track's previewUrl
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setProgress(0);
    setAudioNotice('');

    if (track?.previewUrl) {
      audio.load();
    }

    const onTimeUpdate = () => {
      if (audio.duration && Number.isFinite(audio.duration)) {
        setProgress(Math.min(1, audio.currentTime / audio.duration));
      }
    };
    const onEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };
    const onPause = () => setIsPlaying(false);
    const onPlay = () => setIsPlaying(true);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('play', onPlay);
    };
  }, [track?.previewUrl]);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!popoverOpen) return undefined;

    const handleOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setPopoverOpen(false);
      }
    };
    const handleEsc = (event) => {
      if (event.key === 'Escape') setPopoverOpen(false);
    };

    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [popoverOpen]);

  const handleTogglePlay = async (event) => {
    event?.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    let clipUrl = track?.previewUrl || '';

    // If tapped before initial fetch finished or previewUrl was missing, recover on demand!
    if (!clipUrl) {
      setAudioNotice('Fetching 30s Apple Music clip…');
      try {
        const fresh =
          track?.title && !track.title.toLowerCase().includes('syncing')
            ? await findTrackPreview(track.title, track.artist)
            : await resolveLastPlayedTrack(
                PROFILE.appleMusic.defaultSearchQuery,
                PROFILE.appleMusic.fallbackTrack,
                configuredUser
              );
        if (fresh?.previewUrl) {
          clipUrl = fresh.previewUrl;
          setTrack((prev) => ({
            ...prev,
            ...fresh,
            source: fresh.source || prev.source,
          }));
          audio.src = clipUrl;
          audio.load();
        }
      } catch {
        // handled below
      }
    }

    if (!clipUrl) {
      setAudioNotice('30s preview unavailable for this track — open in Apple Music.');
      setPopoverOpen(true);
      return;
    }

    try {
      setAudioNotice('');
      if (audio.src !== clipUrl) {
        audio.src = clipUrl;
      }
      await audio.play();
      setIsPlaying(true);
    } catch {
      // iOS Safari occasionally needs a direct second tap right after an async fetch
      setAudioNotice('Preview ready — tap Play once more to listen.');
      setPopoverOpen(true);
    }
  };

  const handleCatalogSearch = async (event) => {
    event.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSyncStatus('');
    try {
      const hits = await searchAppleMusicCatalog(searchQuery, 5);
      setSearchResults(hits);
      if (hits.length === 0) setSyncStatus('No Apple Music matches found.');
    } catch {
      setSyncStatus('Could not reach Apple Music catalog right now.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectTrack = (chosen) => {
    const updated = { ...chosen, source: 'Synced · Apple Music' };
    setTrack(updated);
    savePinnedTrack(updated);
    setSearchResults([]);
    setSearchQuery('');
    setSyncStatus(`Pinned “${chosen.title}”`);
  };

  // Connect free ListenBrainz -> Apple Music account (username only, zero API key!)
  const handleSaveListenBrainz = async (event) => {
    event.preventDefault();
    const clean = lbUser.trim();
    if (!clean) {
      saveListenBrainzUser('');
      setSyncStatus('Cleared ListenBrainz sync.');
      return;
    }

    setSyncStatus(`Syncing @${clean}…`);
    try {
      const liveTrack = await fetchFromListenBrainz(clean);
      saveListenBrainzUser(clean);
      if (liveTrack) {
        setTrack(liveTrack);
        setSyncStatus(`Live synced · @${clean}`);
        setShowLiveSetup(false);
      } else {
        setSyncStatus(`Connected @${clean} — play 1 song on Apple Music to populate!`);
      }
    } catch (err) {
      setSyncStatus(err?.message || 'Could not reach ListenBrainz.');
    }
  };

  const ringRadius = 16.5;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  const isLockedToEnvAccount = Boolean(configuredUser);

  return (
    <div ref={rootRef} className="vinyl-widget">
      {/* Hidden HTML5 Audio Engine playing the real Apple Music .m4a preview (iOS Safari playsInline) */}
      <audio
        ref={audioRef}
        src={track?.previewUrl || undefined}
        preload="auto"
        playsInline
      />

      {/* Aesthetic Rounded Pill-Card sitting right beside the Sun logo */}
      <div
        className={`vinyl-card ${isPlaying ? 'vinyl-card--playing' : ''}`}
        role="region"
        aria-label="Last played Apple Music song"
      >
        {/* Left: Spinning Cover-Art Vinyl Disc + Live Progress Ring */}
        <button
          type="button"
          className="vinyl-disc-btn"
          onClick={(event) => {
            // On mobile where track text is collapsed, tapping the spinning vinyl opens full track details
            if (window.matchMedia('(max-width: 720px)').matches) {
              setPopoverOpen((prev) => !prev);
            } else {
              handleTogglePlay(event);
            }
          }}
          aria-pressed={isPlaying}
          aria-label={
            isPlaying
              ? `Pause or inspect ${track.title} by ${track.artist}`
              : `Play or inspect ${track.title} by ${track.artist}`
          }
          title={isPlaying ? 'Pause preview' : 'Play Apple Music preview'}
        >
          <svg className="vinyl-progress-ring" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r={ringRadius} className="vinyl-progress-ring__track" />
            <circle
              cx="20"
              cy="20"
              r={ringRadius}
              className="vinyl-progress-ring__fill"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>

          <span className={`vinyl-disc ${isPlaying ? 'vinyl-disc--spinning' : ''}`}>
            <span className="vinyl-disc__grooves" aria-hidden="true" />
            <span className="vinyl-disc__label">
              {track.artwork ? (
                <img src={track.artwork} alt="" className="vinyl-disc__art" loading="eager" />
              ) : (
                <span className="vinyl-disc__art-fallback" aria-hidden="true">
                  <DooMusic size={12} />
                </span>
              )}
              <span className="vinyl-disc__spindle" aria-hidden="true" />
            </span>
          </span>
          <span className="vinyl-disc__glint" aria-hidden="true" />
        </button>

        {/* Middle: Editorial Last Played / Now Playing metadata */}
        <button
          type="button"
          className="vinyl-card__info"
          onClick={() => setPopoverOpen((prev) => !prev)}
          aria-expanded={popoverOpen}
          aria-label="Open Apple Music turntable details"
        >
          <span className="vinyl-card__kicker">
            {isPlaying ? (
              <>
                <span className="vinyl-eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span>Playing</span>
              </>
            ) : (
              <span>
                {isLoading ? 'Syncing…' : track.isNowPlaying ? 'Now Playing' : 'Last Played'}
              </span>
            )}
          </span>
          <span className="vinyl-card__track">
            <span className="vinyl-card__title">{track.title}</span>
            <span className="vinyl-card__sep" aria-hidden="true">
              ·
            </span>
            <span className="vinyl-card__artist">{track.artist}</span>
          </span>
        </button>

        {/* Mobile-only tiny trigger to open turntable popover */}
        <button
          type="button"
          className="vinyl-card__mobile-sync"
          onClick={() => setPopoverOpen((prev) => !prev)}
          aria-expanded={popoverOpen}
          aria-label="Open Apple Music turntable details"
        >
          <DooSync size={13} />
        </button>

        {/* Right: Blurred Play / Pause icon swap */}
        <button
          type="button"
          className="vinyl-card__play"
          onClick={handleTogglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? 'Pause song' : 'Play song'}
        >
          <BlurIconSwap
            showSecond={isPlaying}
            first={<DooPlay size={14} />}
            second={<DooPause size={14} />}
            size={14}
          />
        </button>
      </div>

      {/* Expandable Aesthetic Turntable & Sync Popover */}
      {popoverOpen && (
        <div className="vinyl-popover" data-lenis-prevent>
          <div className="vinyl-popover__top">
            <span className="vinyl-popover__kicker">
              <DooMusic size={13} />
              <span>{track.source || 'Apple Music'}</span>
            </span>
            <button
              type="button"
              className="vinyl-popover__close"
              onClick={() => setPopoverOpen(false)}
              aria-label="Close Apple Music card"
            >
              <DooClose size={15} />
            </button>
          </div>

          <div className="vinyl-turntable">
            <div
              className="vinyl-turntable__platter"
              onClick={handleTogglePlay}
              role="button"
              tabIndex={0}
              aria-label={isPlaying ? 'Pause vinyl' : 'Spin vinyl'}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTogglePlay();
                }
              }}
            >
              <span
                className={`vinyl-disc vinyl-disc--lg ${
                  isPlaying ? 'vinyl-disc--spinning' : ''
                }`}
              >
                <span className="vinyl-disc__grooves" aria-hidden="true" />
                <span className="vinyl-disc__label vinyl-disc__label--lg">
                  {track.artwork ? (
                    <img
                      src={track.artwork}
                      alt={`${track.title} cover art`}
                      className="vinyl-disc__art"
                    />
                  ) : (
                    <span className="vinyl-disc__art-fallback">
                      <DooMusic size={18} />
                    </span>
                  )}
                  <span className="vinyl-disc__spindle vinyl-disc__spindle--lg" />
                </span>
              </span>
              <span className="vinyl-disc__glint" aria-hidden="true" />
              <span
                className={`vinyl-tonearm ${isPlaying ? 'vinyl-tonearm--engaged' : ''}`}
                aria-hidden="true"
              />
            </div>

            <div className="vinyl-turntable__meta">
              <div className="vinyl-turntable__title">{track.title}</div>
              <div className="vinyl-turntable__artist">{track.artist}</div>
              {track.album && <div className="vinyl-turntable__album">{track.album}</div>}

              <div className="vinyl-turntable__actions">
                <button
                  type="button"
                  className="vinyl-action-pill"
                  onClick={handleTogglePlay}
                >
                  <BlurIconSwap
                    showSecond={isPlaying}
                    first={<DooPlay size={13} />}
                    second={<DooPause size={13} />}
                    size={13}
                  />
                  <span>{isPlaying ? 'Pause' : 'Play 30s'}</span>
                </button>

                {track.appleMusicUrl && (
                  <a
                    href={track.appleMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vinyl-apple-link"
                  >
                    <span>Apple Music</span>
                    <DooArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </div>
          </div>

          {audioNotice && <p className="vinyl-notice">{audioNotice}</p>}

          {!isLockedToEnvAccount && (
            <>
              <form className="vinyl-search-form" onSubmit={handleCatalogSearch}>
                <DooSearch size={14} className="vinyl-search-form__icon" />
                <input
                  type="text"
                  className="vinyl-search-form__input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Preview any Apple Music song…"
                  aria-label="Search Apple Music catalog"
                />
                <button
                  type="submit"
                  className="vinyl-search-form__btn"
                  disabled={isSearching}
                >
                  {isSearching ? '…' : 'Find'}
                </button>
              </form>

              {searchResults.length > 0 && (
                <ul className="vinyl-results">
                  {searchResults.map((hit) => (
                    <li key={hit.id}>
                      <button
                        type="button"
                        className="vinyl-result-item"
                        onClick={() => handleSelectTrack(hit)}
                      >
                        {hit.artwork && (
                          <img src={hit.artwork} alt="" className="vinyl-result-item__art" />
                        )}
                        <span className="vinyl-result-item__text">
                          <span className="vinyl-result-item__title">{hit.title}</span>
                          <span className="vinyl-result-item__artist">{hit.artist}</span>
                        </span>
                        <span className="vinyl-result-item__badge">Sync</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="vinyl-sync-footer">
                <button
                  type="button"
                  className="vinyl-sync-toggle"
                  onClick={() => setShowLiveSetup((v) => !v)}
                >
                  <DooSync size={13} />
                  <span>
                    {showLiveSetup ? 'Hide live sync' : 'Connect ListenBrainz (Free)'}
                  </span>
                </button>
                {syncStatus && <span className="vinyl-sync-status">{syncStatus}</span>}
              </div>

              {showLiveSetup && (
                <form className="vinyl-live-form" onSubmit={handleSaveListenBrainz}>
                  <p className="vinyl-live-form__hint">
                    100% free &amp; open-source — no API key needed! Enter your{' '}
                    <strong>ListenBrainz</strong> username after linking Apple Music with{' '}
                    <strong>FastScrobbler</strong>.
                  </p>
                  <input
                    type="text"
                    className="vinyl-live-form__input"
                    value={lbUser}
                    onChange={(e) => setLbUser(e.target.value)}
                    placeholder="ListenBrainz username"
                    aria-label="ListenBrainz username"
                  />
                  <button type="submit" className="vinyl-live-form__submit">
                    Save &amp; Sync Live
                  </button>
                </form>
              )}
            </>
          )}

          {isLockedToEnvAccount && (
            <div className="vinyl-sync-footer">
              <button
                type="button"
                className="vinyl-sync-toggle"
                onClick={() => refreshTrack(false)}
              >
                <DooSync size={13} />
                <span>Refresh live Apple Music play</span>
              </button>
              {syncStatus && <span className="vinyl-sync-status">{syncStatus}</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
