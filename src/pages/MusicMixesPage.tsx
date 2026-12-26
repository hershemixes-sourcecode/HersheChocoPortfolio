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

      <WorkIncludesSection headingAs="h1" />
      <ProductVideographySection />
      <YoutubeVideosSection />
      <MixcloudPlayerSection />
      <FooterSection />
    </main>
  );
}
