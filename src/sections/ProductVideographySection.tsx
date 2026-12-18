import { useEffect, useRef, useState } from 'react';
import { useSiteMedia } from '../context/useSiteMedia';
import type { VideoCardItem } from '../data/siteMedia';
import './ProductVideographySection.css';

export type { VideoCardItem };

interface ProductVideographySectionProps {
  items?: VideoCardItem[];
}

export function ProductVideographySection({
  items,
}: ProductVideographySectionProps) {
  const { media } = useSiteMedia();
  const resolvedItems = items ?? media.liveSets;
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [postersVisible, setPostersVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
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

        <div className="pv-grid">
          {resolvedItems.map((item) => {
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

                <div className="pv-card-body">
                  <h3 className="pv-client-name">{item.clientName}</h3>
                  <p className="pv-client-detail">{item.details}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
