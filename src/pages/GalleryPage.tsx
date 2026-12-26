import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { GallerySection } from '../sections/GallerySection';
import { FooterSection } from '../sections/FooterSection';
import './Subpage.css';

export function GalleryPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-main" id="top">
      <a className="skip-link" href="#gallery">
        Skip to gallery
      </a>
      <SiteHeader activePath="/gallery" />

      <GallerySection headingAs="h1" />
      <FooterSection />
    </main>
  );
}
