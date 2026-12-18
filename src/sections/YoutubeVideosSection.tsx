import { useEffect, useRef, useState } from 'react';
import { useSiteMedia } from '../context/useSiteMedia';
import './YoutubeVideosSection.css';

interface YoutubeVideosSectionProps {
  liveVideoUrl?: string;
  filmVideoUrl?: string;
  totalFilms?: number;
}

export function YoutubeVideosSection({
  liveVideoUrl,
  filmVideoUrl,
  totalFilms = 3,
}: YoutubeVideosSectionProps) {
  const { media } = useSiteMedia();
  const resolvedClipVideo = media.youtube.clipVideoSrc;
  const resolvedPoster = media.youtube.posterSrc;
  const resolvedLiveVideoUrl = liveVideoUrl ?? media.youtube.liveVideoUrl;
  const [activeSlot, setActiveSlot] = useState<'live' | 'film' | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [inView, setInView] = useState(false);
  const [filmIndex, setFilmIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = previewVideoRef.current;
    if (!video || !inView) return;
    video.muted = !soundOn;
    if (soundOn) {
      video.volume = 1;
    }
    video.play().catch(() => {});
  }, [inView, soundOn]);

  const handlePrevFilm = () => {
    setFilmIndex((prev) => (prev - 1 + totalFilms) % totalFilms);
  };

  const handleNextFilm = () => {
    setFilmIndex((prev) => (prev + 1) % totalFilms);
  };

  return (
    <section
      ref={sectionRef}
      id="youtube"
      className="yt-section"
      aria-labelledby="yt-heading"
    >
      <div className="yt-inner">
        <div className="yt-left-col">
          <h2 id="yt-heading" className="yt-heading">
            <span>LIVE IN HONGKONG</span>
          </h2>

          <div className="yt-main-stage">
            <div
              className="yt-main-box"
              role="region"
              aria-label="Featured live Hong Kong DJ clip"
            >
              <video
                ref={previewVideoRef}
                className="yt-main-media"
                src={resolvedClipVideo}
                poster={resolvedPoster}
                width={1280}
                height={720}
                autoPlay={inView}
                loop
                muted={!soundOn}
                playsInline
                preload={inView ? 'auto' : 'metadata'}
                aria-hidden="true"
                onClick={() => setSoundOn((prev) => !prev)}
                onEnded={(e) => {
                  e.currentTarget.currentTime = 0;
                  void e.currentTarget.play().catch(() => {});
                }}
              />
              <div className="yt-main-scrim" aria-hidden="true" />
            </div>

            <div className="yt-main-controls">
              {resolvedLiveVideoUrl ? (
                <a
                  className="yt-watch-live-btn"
                  href={resolvedLiveVideoUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <svg
                    className="yt-btn-logo"
                    viewBox="0 0 28 20"
                    aria-hidden="true"
                  >
                    <rect width="28" height="20" rx="5.5" fill="#FF0033" />
                    <path d="M11.4 6.2 18.4 10l-7 3.8V6.2Z" fill="#FFFFFF" />
                  </svg>
                  <span>FOLLOW AND WATCH</span>
                </a>
              ) : (
                <button
                  type="button"
                  className="yt-watch-live-btn"
                  aria-pressed={activeSlot === 'live'}
                  onClick={() =>
                    setActiveSlot((prev) => (prev === 'live' ? null : 'live'))
                  }
                >
                  <span className="yt-btn-tri" aria-hidden="true">
                    ▶
                  </span>
                  <span>
                    {activeSlot === 'live' ? 'WATCHING' : 'FOLLOW AND WATCH'}
                  </span>
                </button>
              )}

              <button
                type="button"
                className={`yt-sound-btn ${soundOn ? 'is-unmuted' : ''}`}
                aria-pressed={soundOn}
                onClick={() => setSoundOn((prev) => !prev)}
              >
                {soundOn ? (
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M11 5 6.5 9H3v6h3.5L11 19V5Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M11 5 6.5 9H3v6h3.5L11 19V5Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m16 9 5 6M21 9l-5 6"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                <span>{soundOn ? 'TURN OFF SOUND' : 'TURN ON SOUND'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="yt-right-col">
          <div
            className="yt-side-box"
            role="region"
            aria-label="Vertical YouTube short or live film slot"
          >
            <div className="yt-side-top">
              <span>
                LIVE FILM · 0{filmIndex + 1} / 0{totalFilms}
              </span>
              <span>HONG KONG · YOUTUBE</span>
            </div>

            {filmVideoUrl ? (
              <a
                className="yt-watch-film-btn"
                href={filmVideoUrl}
                target="_blank"
                rel="noreferrer"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M8.2 5.4a.8.8 0 0 1 1.24-.67l10.2 6.6a.8.8 0 0 1 0 1.34l-10.2 6.6a.8.8 0 0 1-1.24-.67V5.4Z"
                  />
                </svg>
                <span>WATCH FILM</span>
              </a>
            ) : (
              <button
                type="button"
                className="yt-watch-film-btn"
                aria-pressed={activeSlot === 'film'}
                onClick={() =>
                  setActiveSlot((prev) => (prev === 'film' ? null : 'film'))
                }
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M8.2 5.4a.8.8 0 0 1 1.24-.67l10.2 6.6a.8.8 0 0 1 0 1.34l-10.2 6.6a.8.8 0 0 1-1.24-.67V5.4Z"
                  />
                </svg>
                <span>{activeSlot === 'film' ? 'READY' : 'WATCH FILM'}</span>
              </button>
            )}

            <div className="yt-side-bottom">
              <button
                type="button"
                className="yt-pause-btn"
                onClick={handleNextFilm}
              >
                WATCH NEXT
              </button>

              <div className="yt-nav-btns" role="group" aria-label="Film navigation">
                <button
                  type="button"
                  className="yt-nav-btn"
                  onClick={handlePrevFilm}
                  aria-label="Previous film"
                  title="Previous"
                >
                  ← PREV
                </button>
                <button
                  type="button"
                  className="yt-nav-btn"
                  onClick={handleNextFilm}
                  aria-label="Next film"
                  title="Next"
                >
                  NEXT →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
