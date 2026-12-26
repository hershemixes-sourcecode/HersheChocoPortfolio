import { useState } from 'react';
import { useSiteMedia } from '../context/useSiteMedia';
import type { GalleryItem } from '../data/siteMedia';
import './GallerySection.css';

export type { GalleryItem };

const CATEGORIES = [
  'ALL',
  'BAR & CLUB SCENE',
  'PRIVATE PARTY',
  'CORPORATE EVENTS',
  'SEASONAL EVENTS',
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

// 4-col x 2-row editorial grid: default ordered items + any newly added featured items
const FEATURED_ALL_ORDER = [
  'bar-2',
  'priv-1',
  'corp-2',
  'seas-1',
  'corp-5',
  'priv-6',
  'seas-2',
] as const;

interface GallerySectionProps {
  items?: GalleryItem[];
  headingAs?: 'h1' | 'h2';
}

export function GallerySection({
  items,
  headingAs = 'h2',
}: GallerySectionProps) {
  const HeadingTag = headingAs;
  const { media } = useSiteMedia();
  const resolvedItems = items ?? media.galleryItems;
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('ALL');

  const visibleItems = (() => {
    if (activeCategory !== 'ALL') {
      return resolvedItems.filter((item) => item.category === activeCategory);
    }
    const orderedIds = new Set<string>(FEATURED_ALL_ORDER);
    const newlyFeatured = resolvedItems.filter(
      (it) => it.featuredInAll && !orderedIds.has(it.id),
    );
    const defaultFeatured = FEATURED_ALL_ORDER.map((id) =>
      resolvedItems.find((it) => it.id === id),
    ).filter((it): it is GalleryItem => Boolean(it));
    return [...newlyFeatured, ...defaultFeatured];
  })();

  return (
    <section
      id="gallery"
      className="gal-section"
      aria-labelledby="gal-heading"
    >
      <div className="gal-inner">
        <header className="gal-header">
          <HeadingTag id="gal-heading" className="gal-brand">
            GALLERY
          </HeadingTag>
          <p className="gal-subtitle">
            Moments From the Booth · Hong Kong (
            {activeCategory === 'ALL'
              ? `${resolvedItems.length} Photos`
              : `${visibleItems.length} of ${resolvedItems.length} Photos`}
            )
          </p>
        </header>

        <div className="gal-body">
          <aside className="gal-sidebar">
            <ul className="gal-filter-list" aria-label="Gallery categories">
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <li key={category}>
                    <button
                      type="button"
                      className={`gal-filter-btn ${isActive ? 'is-active' : ''}`}
                      onClick={() => setActiveCategory(category)}
                      aria-pressed={isActive}
                    >
                      {category}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="gal-logo-slot">
              <img
                className="gal-logo-img"
                src="/images/hershe-logo-transparent.png"
                alt="Hershe Choco emblem"
                width={220}
                height={220}
                loading="lazy"
                decoding="async"
              />
            </div>

            <a className="gal-need-work" href="/booking#inquiry">
              BOOK HERSHE
            </a>
          </aside>

          <div
            className={`gal-grid ${activeCategory !== 'ALL' ? 'is-filtered' : ''}`}
          >
            {visibleItems.map((item) => (
              <figure
                key={item.id}
                className={`gal-tile ${item.wide ? 'gal-tile--wide' : ''}`}
              >
                <img
                  className="gal-tile-img"
                  src={item.imageSrc}
                  alt={`Hershe Choco, ${item.label}`}
                  width={item.wide ? 1024 : 680}
                  height={item.wide ? 576 : 1024}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
