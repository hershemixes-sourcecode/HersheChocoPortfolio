import { useCallback, useEffect, useRef, useState } from 'react';
import { useSiteMedia } from '../context/useSiteMedia';
import type { MixcloudTrack } from '../data/siteMedia';
import './MixcloudPlayerSection.css';

export type { MixcloudTrack };

const MIXCLOUD_WIDGET_ORIGIN = 'https://player-widget.mixcloud.com';

const GENRE_FILTERS = [
  'ALL',
  'HOUSE',
  'TECH HOUSE',
  'UK GARAGE',
  'HIP-HOP / BASS',
  'OPEN FORMAT',
] as const;

type GenreFilter = (typeof GENRE_FILTERS)[number];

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
  const { media } = useSiteMedia();
  const tracks = media.mixes;
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeGenre, setActiveGenre] = useState<GenreFilter>('ALL');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [engineSrc, setEngineSrc] = useState<string>(() =>
    buildWidgetSrc(tracks[0]?.mixcloudKey || '', false),
  );

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const apiReadyRef = useRef(false);
  const methodIdRef = useRef(0);
  const pendingPlayRef = useRef(false);
  const confirmedPlayingRef = useRef(false);
  const autoplayFallbackTimerRef = useRef<number | null>(null);

  const safeIndex = activeIndex < tracks.length ? activeIndex : 0;
  const activeTrack = tracks[safeIndex] ?? tracks[0];
  const filteredTracks = tracks.map((track, originalIndex) => ({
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
    const nextTrack = tracks[index];
    if (!nextTrack) return;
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
