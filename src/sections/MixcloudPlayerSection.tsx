import { useCallback, useEffect, useRef, useState } from 'react';
import './MixcloudPlayerSection.css';

const MIXCLOUD_WIDGET_ORIGIN = 'https://player-widget.mixcloud.com';

export interface MixcloudTrack {
  id: string;
  genres: string;
  filterGenres: readonly string[];
  headline: string;
  listTitle: string;
  title: string;
  duration: string;
  durationSeconds: number;
  coverSrc: string;
  mixcloudKey: string;
  mixcloudUrl: string;
}

const GENRE_FILTERS = [
  'ALL',
  'HOUSE',
  'TECH HOUSE',
  'UK GARAGE',
  'HIP-HOP / BASS',
  'OPEN FORMAT',
] as const;

type GenreFilter = (typeof GENRE_FILTERS)[number];

const HERSHE_TRACKS: MixcloudTrack[] = [
  {
    id: 'miami-bass-jersey-club',
    genres: 'MIAMI BASS · JERSEY CLUB · HIP-HOP',
    filterGenres: ['HIP-HOP / BASS'],
    headline: 'MIAMI BASS & JERSEY CLUB',
    listTitle: 'Miami Bass & Jersey Club',
    title: 'Miami Bass & Jersey Club Hiphop Hershe Edit',
    duration: '1:01:18',
    durationSeconds: 3678,
    coverSrc:
      'https://framerusercontent.com/images/09Sufrh4VVjRmlexePmPoKnM8YU.jpg?scale-down-to=640',
    mixcloudKey: '/hershemusic/miami-bass-jersey-club-hiphop-hershe-edit/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/miami-bass-jersey-club-hiphop-hershe-edit/',
  },
  {
    id: 'zinger-halloween-open-format',
    genres: 'COMMERCIAL HOUSE · POP · K-POP · R&B',
    filterGenres: ['OPEN FORMAT', 'HOUSE'],
    headline: 'ZINGER HALLOWEEN PARTY',
    listTitle: 'Zinger Halloween Party · Open Format',
    title: 'Commercial House / Pop / K-pop / R&B (Hershe Edit)',
    duration: '1:15:32',
    durationSeconds: 4532,
    coverSrc:
      'https://framerusercontent.com/images/vQvbTeFQC3WRYCRwh6dYSQ5qFIA.jpg?scale-down-to=640',
    mixcloudKey: '/hershemusic/zinger-halloween-party-2026-open-format/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/zinger-halloween-party-2026-open-format/',
  },
  {
    id: 'gweilo-ukg-bassline',
    genres: 'UK GARAGE · BASSLINE · JAZZ DEEP HOUSE',
    filterGenres: ['UK GARAGE', 'HOUSE'],
    headline: 'GWEILO BEER HONG KONG',
    listTitle: 'Gweilo Beer HK · UKG & Deep House',
    title: 'UKG Bassline / Jazz Deep House (Hershe Edit)',
    duration: '2:49:18',
    durationSeconds: 10158,
    coverSrc:
      'https://framerusercontent.com/images/Pi5sg1HZaZOoOSFEzwgQcJV7Zg.jpg?scale-down-to=640',
    mixcloudKey: '/hershemusic/gweilo-beer-hong-kong-uk-garage-basslinehershe/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/gweilo-beer-hong-kong-uk-garage-basslinehershe/',
  },
  {
    id: 'crushed-wine-bar-jazz-deep-house',
    genres: 'JAZZ DEEP HOUSE · LOUNGE MIXTAPE',
    filterGenres: ['HOUSE'],
    headline: 'CRUSHED WINE BAR HK',
    listTitle: 'Crushed Wine Bar · Jazz Deep House',
    title: 'Jazz Deep House (Hershe Edit)',
    duration: '56:37',
    durationSeconds: 3397,
    coverSrc:
      'https://framerusercontent.com/images/qCu4S4XnkIUvSoeo2L5qMyDJlM.jpg?scale-down-to=640',
    mixcloudKey:
      '/hershemusic/crushed-wine-bar-hong-kong-mixtape-jazz-deep-househershe/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/crushed-wine-bar-hong-kong-mixtape-jazz-deep-househershe/',
  },
  {
    id: 'yume-bar-tech-house',
    genres: 'TECH HOUSE · CLUB SET',
    filterGenres: ['TECH HOUSE', 'HOUSE'],
    headline: 'YUME BAR HONG KONG',
    listTitle: 'Yume Bar HK · Tech House',
    title: 'Tech House (Hershe Edit)',
    duration: '1:01:58',
    durationSeconds: 3718,
    coverSrc:
      'https://framerusercontent.com/images/BanR1doNNi5c3UmlhJghVsezZ2w.jpg?scale-down-to=640',
    mixcloudKey: '/hershemusic/yume-bar-hong-kong-set-tech-house-hershe-edit/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/yume-bar-hong-kong-set-tech-house-hershe-edit/',
  },
  {
    id: 'sonic-kitchen-electro-house',
    genres: 'ELECTRO HOUSE · OPEN FORMAT',
    filterGenres: ['HOUSE', 'OPEN FORMAT'],
    headline: 'SONIC KITCHEN #1',
    listTitle: 'Sonic Kitchen #1 · Electro House',
    title: 'Electro House / Open Format (Hershe Edit)',
    duration: '44:47',
    durationSeconds: 2687,
    coverSrc:
      'https://framerusercontent.com/images/TfNDdeQOgIwhe3rtLLY2aMr4.jpg?scale-down-to=640',
    mixcloudKey:
      '/hershemusic/sonic-kitchen-1-electro-houseopenformat-hershe-edit/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/sonic-kitchen-1-electro-houseopenformat-hershe-edit/',
  },
  {
    id: 'disney-chill-house',
    genres: 'CHILL HOUSE · DINNER BALLROOM SET',
    filterGenres: ['HOUSE'],
    headline: 'DISNEYLAND HOTEL SET',
    listTitle: 'Disneyland Hotel · Chill House',
    title: 'Chill House (Hershe Edit)',
    duration: '35:17',
    durationSeconds: 2117,
    coverSrc:
      'https://framerusercontent.com/images/WKIqiYH3RbqeKdcHqWMJFu1xPA.jpg?scale-down-to=640',
    mixcloudKey:
      '/hershemusic/disney-land-hotel-dinner-set-chill-house-hershe-edit/',
    mixcloudUrl:
      'https://www.mixcloud.com/hershemusic/disney-land-hotel-dinner-set-chill-house-hershe-edit/',
  },
];

function buildWidgetSrc(feedKey: string, autoplay: boolean): string {
  const auto = autoplay ? '&autoplay=1' : '';
  return `${MIXCLOUD_WIDGET_ORIGIN}/widget/iframe/?hide_cover=1&mini=1&light=1${auto}&feed=${encodeURIComponent(feedKey)}`;
}

function formatTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MixcloudPlayerSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeGenre, setActiveGenre] = useState<GenreFilter>('ALL');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [engineSrc, setEngineSrc] = useState<string>(() =>
    buildWidgetSrc(HERSHE_TRACKS[0].mixcloudKey, false),
  );

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const apiReadyRef = useRef(false);
  const methodIdRef = useRef(0);
  const pendingPlayRef = useRef(false);
  const confirmedPlayingRef = useRef(false);
  const autoplayFallbackTimerRef = useRef<number | null>(null);

  const activeTrack = HERSHE_TRACKS[activeIndex];
  const filteredTracks = HERSHE_TRACKS.map((track, originalIndex) => ({
    track,
    originalIndex,
  })).filter(
    ({ track }) =>
      activeGenre === 'ALL' || track.filterGenres.includes(activeGenre),
  );
  const progressPct =
    activeTrack.durationSeconds > 0
      ? Math.min(
          100,
          Math.round((elapsedSec / activeTrack.durationSeconds) * 100),
        )
      : 0;

  const postToWidget = useCallback((payload: unknown) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify(payload), MIXCLOUD_WIDGET_ORIGIN);
  }, []);

  const callWidgetMethod = useCallback(
    (methodName: string, ...args: unknown[]) => {
      methodIdRef.current += 1;
      postToWidget({
        type: 'method',
        data: {
          methodId: methodIdRef.current,
          methodName,
          args,
        },
      });
    },
    [postToWidget],
  );

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== MIXCLOUD_WIDGET_ORIGIN) return;
      if (event.source !== iframeRef.current?.contentWindow) return;

      let parsed: {
        mixcloud?: string;
        type?: string;
        data?: { eventName?: string; args?: unknown[] };
      };
      try {
        parsed = JSON.parse(String(event.data));
      } catch {
        return;
      }
      if (parsed?.mixcloud !== 'playerWidget') return;

      if (parsed.type === 'ready') {
        postToWidget({ type: 'getApi' });
      } else if (parsed.type === 'api') {
        apiReadyRef.current = true;
        if (pendingPlayRef.current) {
          pendingPlayRef.current = false;
          callWidgetMethod('play');
        }
      } else if (parsed.type === 'event' && parsed.data?.eventName) {
        const { eventName, args = [] } = parsed.data;
        if (eventName === 'play') {
          confirmedPlayingRef.current = true;
          if (autoplayFallbackTimerRef.current !== null) {
            window.clearTimeout(autoplayFallbackTimerRef.current);
            autoplayFallbackTimerRef.current = null;
          }
          setIsPlaying(true);
        } else if (eventName === 'pause' || eventName === 'ended') {
          confirmedPlayingRef.current = false;
          setIsPlaying(false);
        } else if (eventName === 'progress') {
          confirmedPlayingRef.current = true;
          const pos = Number(args[0]);
          if (Number.isFinite(pos)) {
            setElapsedSec(Math.floor(pos));
          }
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      if (autoplayFallbackTimerRef.current !== null) {
        window.clearTimeout(autoplayFallbackTimerRef.current);
      }
    };
  }, [callWidgetMethod, postToWidget]);

  const handleEngineLoad = () => {
    apiReadyRef.current = false;
    postToWidget({ type: 'getApi' });
    window.setTimeout(() => {
      if (!apiReadyRef.current) {
        postToWidget({ type: 'getApi' });
      }
    }, 350);
  };

  const selectTrack = (index: number, shouldPlay = isPlaying) => {
    const nextTrack = HERSHE_TRACKS[index];
    setActiveIndex(index);
    setElapsedSec(0);
    setCopiedLink(false);
    pendingPlayRef.current = shouldPlay;

    if (apiReadyRef.current) {
      callWidgetMethod('load', nextTrack.mixcloudKey, shouldPlay);
    } else {
      setEngineSrc(buildWidgetSrc(nextTrack.mixcloudKey, shouldPlay));
    }
  };

  const handleTogglePlay = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    pendingPlayRef.current = nextState;

    if (autoplayFallbackTimerRef.current !== null) {
      window.clearTimeout(autoplayFallbackTimerRef.current);
      autoplayFallbackTimerRef.current = null;
    }

    if (!nextState) {
      confirmedPlayingRef.current = false;
      if (apiReadyRef.current) {
        callWidgetMethod('pause');
      } else {
        setEngineSrc(buildWidgetSrc(activeTrack.mixcloudKey, false));
      }
      return;
    }

    if (apiReadyRef.current) {
      callWidgetMethod('play');
      autoplayFallbackTimerRef.current = window.setTimeout(() => {
        if (!confirmedPlayingRef.current && pendingPlayRef.current) {
          setEngineSrc(buildWidgetSrc(activeTrack.mixcloudKey, true));
        }
      }, 800);
    } else {
      setEngineSrc(buildWidgetSrc(activeTrack.mixcloudKey, true));
    }
  };

  const handleSeek = (pct: number) => {
    const targetSec = Math.round((pct / 100) * activeTrack.durationSeconds);
    setElapsedSec(targetSec);
    if (apiReadyRef.current) {
      callWidgetMethod('seek', targetSec);
    }
  };

  const handleCopyMixLink = async () => {
    try {
      await navigator.clipboard.writeText(activeTrack.mixcloudUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <section
      id="tracks"
      className="mx-section"
      aria-labelledby="mx-section-heading"
    >
      {/* Hidden Mixcloud audio engine so only the custom player UI is visible */}
      <iframe
        ref={iframeRef}
        className="mx-hidden-engine"
        title="Mixcloud audio engine"
        src={engineSrc}
        onLoad={handleEngineLoad}
        allow="autoplay; encrypted-media"
        tabIndex={-1}
        aria-hidden="true"
      />

      <div className="mx-inner">
        <div className="mx-topbar">
          <span id="mx-section-heading" className="mx-top-label">
            DJ MIXES
          </span>
          <span className="mx-top-meta">HERSHE · 2026</span>
        </div>

        <div className="mx-stage">
          <div className="mx-left">
            <span className="mx-genres">{activeTrack.genres}</span>
            <h2 className="mx-headline">{activeTrack.headline}</h2>

            <div className="mx-player-card">
              <img
                className="mx-player-bg"
                src={activeTrack.coverSrc}
                alt=""
                width={640}
                height={640}
                loading="lazy"
                aria-hidden="true"
              />
              <div className="mx-player-scrim" aria-hidden="true" />

              <div className="mx-player-content">
                <div className="mx-player-top-row">
                  <img
                    className="mx-player-cover"
                    src={activeTrack.coverSrc}
                    alt={`${activeTrack.headline} mix artwork`}
                    width={54}
                    height={54}
                    loading="lazy"
                  />

                  <button
                    type="button"
                    className="mx-play-btn"
                    onClick={handleTogglePlay}
                    aria-label={
                      isPlaying
                        ? `Pause ${activeTrack.title}`
                        : `Play ${activeTrack.title}`
                    }
                    aria-pressed={isPlaying}
                  >
                    {isPlaying ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="currentColor"
                          d="M7.5 5.5h3v13h-3v-13Zm6 0h3v13h-3v-13Z"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="currentColor"
                          d="M8.5 5.6a.9.9 0 0 1 1.38-.76l9.6 6.4a.9.9 0 0 1 0 1.52l-9.6 6.4A.9.9 0 0 1 8.5 18.4V5.6Z"
                        />
                      </svg>
                    )}
                  </button>

                  <p className="mx-player-title">
                    HERSHE · {activeTrack.title}
                  </p>

                  <span className="mx-cloud-tag" aria-hidden="true">
                    MIXCLOUD
                  </span>
                </div>

                <div className="mx-player-bar-row">
                  <div className="mx-scrubber-box">
                    <div
                      className="mx-scrubber-track"
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(to right, #ffffff ${progressPct}%, rgba(255, 255, 255, 0.28) ${progressPct}%)`,
                      }}
                    />
                    <input
                      className="mx-scrubber"
                      type="range"
                      min={0}
                      max={100}
                      value={progressPct}
                      onChange={(e) => handleSeek(Number(e.target.value))}
                      aria-label="Mix playback progress"
                    />
                  </div>
                  <span className="mx-timecode">
                    {formatTime(elapsedSec)} / {activeTrack.duration}
                  </span>
                </div>
              </div>
            </div>

            <div className="mx-actions">
              <a
                className="mx-action-link"
                href={activeTrack.mixcloudUrl}
                target="_blank"
                rel="noreferrer"
              >
                LISTEN ON MIXCLOUD
              </a>

              <button
                type="button"
                className="mx-copy-btn"
                onClick={handleCopyMixLink}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect
                    x="9"
                    y="9"
                    width="10"
                    height="10"
                    rx="1.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M15 9V6.5A1.5 1.5 0 0 0 13.5 5h-7A1.5 1.5 0 0 0 5 6.5v7A1.5 1.5 0 0 0 6.5 15H9"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
                <span>{copiedLink ? 'Copied link' : 'Copy mix link'}</span>
              </button>
            </div>
          </div>

          <div className="mx-right">
            <div
              className="mx-genre-filters"
              role="group"
              aria-label="Filter mixes by genre"
            >
              {GENRE_FILTERS.map((genre) => {
                const isSelected = activeGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    className={`mx-genre-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setActiveGenre(genre)}
                    aria-pressed={isSelected}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>

            <ul className="mx-list" aria-label="Hershe Choco DJ Mixes">
              {filteredTracks.map(({ track, originalIndex }) => {
                const isActive = originalIndex === activeIndex;
                return (
                  <li key={track.id} className="mx-list-item">
                    <button
                      type="button"
                      className={`mx-row-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => selectTrack(originalIndex)}
                      aria-pressed={isActive}
                    >
                      <span className="mx-row-left">
                        <img
                          className="mx-row-thumb"
                          src={track.coverSrc}
                          alt=""
                          width={42}
                          height={42}
                          loading="lazy"
                        />
                        <svg
                          className="mx-wave-icon"
                          viewBox="0 0 20 16"
                          aria-hidden="true"
                        >
                          <rect x="1" y="5" width="2" height="6" rx="1" />
                          <rect x="5" y="2" width="2" height="12" rx="1" />
                          <rect x="9" y="4" width="2" height="8" rx="1" />
                          <rect x="13" y="1" width="2" height="14" rx="1" />
                          <rect x="17" y="5" width="2" height="6" rx="1" />
                        </svg>
                        <span className="mx-row-name">{track.listTitle}</span>
                      </span>

                      <span className="mx-row-time">{track.duration}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mx-bottombar">
          <span className="mx-bottom-label">LIVE</span>
          <span className="mx-bottom-meta">HONG KONG · 2026</span>
        </div>
      </div>
    </section>
  );
}
