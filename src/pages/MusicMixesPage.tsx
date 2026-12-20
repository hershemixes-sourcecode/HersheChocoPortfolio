import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { WorkIncludesSection } from '../sections/WorkIncludesSection';
import { ProductVideographySection } from '../sections/ProductVideographySection';
import { YoutubeVideosSection } from '../sections/YoutubeVideosSection';
import { MixcloudPlayerSection } from '../sections/MixcloudPlayerSection';
import { FooterSection } from '../sections/FooterSection';
import './Subpage.css';

export function MusicMixesPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-main" id="top">
      <a className="skip-link" href="#work">
        Skip to music and mixes
      </a>
      <SiteHeader activePath="/music" />

      <section className="sp-hero" aria-labelledby="music-page-title">
        <div className="sp-hero-inner">
          <p className="sp-kicker">Hershe Choco · Hong Kong Open Format DJ</p>
          <h1 className="sp-title" id="music-page-title">
            Music &amp; Mixes
          </h1>
          <p className="sp-lead">
            Explore featured work, live club reels, YouTube highlights, and
            full-length Mixcloud mixes in one place.
          </p>
          <nav className="sp-jumps" aria-label="Jump to music section">
            <a className="sp-jump-link" href="#work">
              Work
            </a>
            <a className="sp-jump-link" href="#sets">
              Live Sets
            </a>
            <a className="sp-jump-link" href="#youtube">
              YouTube
            </a>
            <a className="sp-jump-link" href="#tracks">
              Tracks
            </a>
          </nav>
        </div>
      </section>

      <WorkIncludesSection />
      <ProductVideographySection />
      <YoutubeVideosSection />
      <MixcloudPlayerSection />
      <FooterSection />
    </main>
  );
}
