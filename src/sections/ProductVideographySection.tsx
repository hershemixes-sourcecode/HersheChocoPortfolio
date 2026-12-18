import { useEffect, useRef, useState } from 'react';
import './ProductVideographySection.css';

export interface VideoCardItem {
  id: string;
  clientName: string;
  details: string;
  videoSrc: string;
  posterSrc: string;
}

const LIVE_SET_ITEMS: VideoCardItem[] = [
  {
    id: 'zinger-live',
    clientName: 'Zinger Live Music',
    details:
      'Open format club night blending commercial house, pop, K-pop, and R&B with high-energy crowd interaction.',
    videoSrc:
      'https://framerusercontent.com/assets/tdOj3MMi23OxP7AfoMpN5Bh5O74.mp4',
    posterSrc:
      'https://framerusercontent.com/images/mLgr8m6ia2tKK3CiaiDv3mgAI.jpg?scale-down-to=1024',
  },
  {
    id: 'yume-bar',
    clientName: 'Yume Bar HK',
    details:
      'Peak-hour tech house and vocal edits tailored for intimate Hong Kong nightlife and late-night dancefloors.',
    videoSrc:
      'https://framerusercontent.com/assets/Is1UN6IdxHD82AuMTMsmk8GcnhE.mp4',
    posterSrc:
      'https://framerusercontent.com/images/vZnomPxR7Y1AxzPVUuzi9J75xU.jpg?scale-down-to=1024',
  },
  {
    id: 'disneyland-hotel',
    clientName: 'HK Disneyland Hotel',
    details:
      'Corporate ballroom gala and chill house dinner soundtrack shifting smoothly into dancefloor celebration.',
    videoSrc:
      'https://framerusercontent.com/assets/qLaSbGnLibOlmpD7dTc16nXRewE.mp4',
    posterSrc:
      'https://framerusercontent.com/images/QawicgAzVIj505wyFCAVr6SXA.jpg?scale-down-to=1024',
  },
  {
    id: 'crushed-wine-bar',
    clientName: 'Crushed Wine & Bar',
    details:
      'Jazz deep house and lounge mixtape session paired with warm soulful vocals and effortless transitions.',
    videoSrc:
      'https://framerusercontent.com/assets/8JCgnW5mpUAdVBtPwDssPELGMI.mp4',
    posterSrc:
      'https://framerusercontent.com/images/qN82BP2BteOubSsxj4rQo8XjS0.jpg?scale-down-to=1024',
  },
  {
    id: 'sonic-kitchen',
    clientName: 'Sonic Kitchen HK',
    details:
      'Electro house and open format DJ set driven by live room reading, guest requests, and seamless mixes.',
    videoSrc:
      'https://framerusercontent.com/assets/Q1XrWHdZuJscwp9CmnXNqsGQi2w.mp4',
    posterSrc:
      'https://framerusercontent.com/images/nicVeQkMWy06Ztr9kLPBFxPn4.jpg?scale-down-to=1024',
  },
];

interface ProductVideographySectionProps {
  items?: VideoCardItem[];
}

export function ProductVideographySection({
  items = LIVE_SET_ITEMS,
}: ProductVideographySectionProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [postersVisible, setPostersVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  useEffect(() => {
    if (postersVisible) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setPostersVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPostersVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [postersVisible]);

  const toggleVideo = (id: string) => {
    const currentVideo = videoRefs.current[id];
    if (!currentVideo) return;

    if (playingId === id && !currentVideo.paused) {
      currentVideo.pause();
      setPlayingId(null);
      return;
    }

    Object.entries(videoRefs.current).forEach(([otherId, el]) => {
      if (otherId !== id && el && !el.paused) {
        el.pause();
      }
    });

    setPlayingId(id);
    currentVideo.muted = false;
    void currentVideo.play().catch(() => {
      currentVideo.muted = true;
      void currentVideo.play().catch(() => {
        setPlayingId(null);
      });
    });
  };

  const handleCarouselScroll = () => {
    const container = gridRef.current;
    if (!container) return;
    const cards = Array.from(container.children) as HTMLElement[];
    if (cards.length === 0) return;

    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - containerCenter);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = idx;
      }
    });
    setActiveSlide(closestIdx);
  };

  const scrollToSlide = (targetIdx: number) => {
    const container = gridRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(items.length - 1, targetIdx));
    const card = container.children[clamped] as HTMLElement | undefined;
    if (!card) return;
    const left =
      card.offsetLeft - (container.clientWidth - card.offsetWidth) / 2;
    container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    setActiveSlide(clamped);
  };

  return (
    <section
      ref={sectionRef}
      id="sets"
      className="pv-section"
      aria-labelledby="pv-heading"
    >
      <div className="pv-inner">
        <header className="pv-header">
          <h2 id="pv-heading" className="pv-heading">
            LIVE SETS &amp; REELS
          </h2>
          <div className="pv-divider-row">
            <span className="pv-divider-line" aria-hidden="true" />
            <span className="pv-group-label">
              RECENT VENUE SETS · HONG KONG
            </span>
            <span className="pv-divider-line" aria-hidden="true" />
          </div>
        </header>

        <div
          ref={gridRef}
          className="pv-grid"
          onScroll={handleCarouselScroll}
          aria-label="Live DJ sets carousel"
        >
          {items.map((item) => {
            const isPlaying = playingId === item.id;
            return (
              <article key={item.id} className="pv-card">
                <button
                  type="button"
                  className={`pv-phone ${isPlaying ? 'is-playing' : ''}`}
                  onClick={() => toggleVideo(item.id)}
                  aria-label={
                    isPlaying
                      ? `Pause ${item.clientName} live set video`
                      : `Play ${item.clientName} live set video`
                  }
                  aria-pressed={isPlaying}
                >
                  <span className="pv-dynamic-island" aria-hidden="true" />

                  <video
                    ref={(el) => {
                      videoRefs.current[item.id] = el;
                    }}
                    className="pv-phone-media"
                    src={item.videoSrc}
                    poster={postersVisible ? item.posterSrc : undefined}
                    preload="none"
                    playsInline
                    loop
                    width={698}
                    height={1024}
                    onEnded={() => setPlayingId(null)}
                  />

                  <span className="pv-play-overlay" aria-hidden="true">
                    {isPlaying ? (
                      <svg viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M7.5 5.5h3v13h-3v-13Zm6 0h3v13h-3v-13Z"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24">
                        <path
                          fill="currentColor"
                          d="M8.5 5.6a.9.9 0 0 1 1.38-.76l9.6 6.4a.9.9 0 0 1 0 1.52l-9.6 6.4A.9.9 0 0 1 8.5 18.4V5.6Z"
                        />
                      </svg>
                    )}
                  </span>
                </button>

                <h3 className="pv-client-name">{item.clientName}</h3>
                <p className="pv-client-detail">{item.details}</p>
              </article>
            );
          })}
        </div>

        <div className="pv-mobile-controls">
          <span className="pv-swipe-meta">
            0{activeSlide + 1} / 0{items.length} · SWIPE
          </span>

          <div className="pv-swipe-arrows" role="group" aria-label="Swipe live sets">
            <button
              type="button"
              className="pv-swipe-btn"
              onClick={() => scrollToSlide(activeSlide - 1)}
              disabled={activeSlide === 0}
              aria-label="Previous live set"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M14.5 6.5 9 12l5.5 5.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="pv-swipe-btn"
              onClick={() => scrollToSlide(activeSlide + 1)}
              disabled={activeSlide === items.length - 1}
              aria-label="Next live set"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M9.5 6.5 15 12l-5.5 5.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
