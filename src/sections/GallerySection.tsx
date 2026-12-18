import { useState } from 'react';
import './GallerySection.css';

export interface GalleryItem {
  id: string;
  category:
    | 'BAR & CLUB SCENE'
    | 'PRIVATE PARTY'
    | 'CORPORATE EVENTS'
    | 'SEASONAL EVENTS';
  label: string;
  imageSrc: string;
  featuredInAll?: boolean;
  wide?: boolean;
}

const CATEGORIES = [
  'ALL',
  'BAR & CLUB SCENE',
  'PRIVATE PARTY',
  'CORPORATE EVENTS',
  'SEASONAL EVENTS',
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

const ALL_GALLERY_ITEMS: GalleryItem[] = [
  // Bar & Club Scene (5 photos)
  {
    id: 'bar-1',
    category: 'BAR & CLUB SCENE',
    label: 'Bar & Club Scene 01',
    imageSrc:
      'https://framerusercontent.com/images/qCu4S4XnkIUvSoeo2L5qMyDJlM.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'bar-2',
    category: 'BAR & CLUB SCENE',
    label: 'Bar & Club Scene 02',
    imageSrc:
      'https://framerusercontent.com/images/TfNDdeQOgIwhe3rtLLY2aMr4.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'bar-3',
    category: 'BAR & CLUB SCENE',
    label: 'Bar & Club Scene 03',
    imageSrc:
      'https://framerusercontent.com/images/vBwZAS3vGmGzwyPShODKGJpx3g.jpg?scale-down-to=1024',
  },
  {
    id: 'bar-4',
    category: 'BAR & CLUB SCENE',
    label: 'Bar & Club Scene 04',
    imageSrc:
      'https://framerusercontent.com/images/Pi5sg1HZaZOoOSFEzwgQcJV7Zg.jpg?scale-down-to=1024',
  },
  {
    id: 'bar-5',
    category: 'BAR & CLUB SCENE',
    label: 'Bar & Club Scene 05',
    imageSrc:
      'https://framerusercontent.com/images/ADGA6qzSGdbyTmZNm0JQwm6JK4.jpg?scale-down-to=1024',
  },

  // Private Party (7 photos)
  {
    id: 'priv-1',
    category: 'PRIVATE PARTY',
    label: 'Private Party 01',
    imageSrc:
      'https://framerusercontent.com/images/va8ugMO0VOZe5GJIayryMNDMJH8.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'priv-2',
    category: 'PRIVATE PARTY',
    label: 'Private Party 02',
    imageSrc:
      'https://framerusercontent.com/images/8I68s3JVbZfkN2F4x7CZNk57Z0.jpg?scale-down-to=1024',
  },
  {
    id: 'priv-3',
    category: 'PRIVATE PARTY',
    label: 'Private Party 03',
    imageSrc:
      'https://framerusercontent.com/images/EMqEze126DF5EHb47mLJBwFYN4.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'priv-4',
    category: 'PRIVATE PARTY',
    label: 'Private Party 04',
    imageSrc:
      'https://framerusercontent.com/images/dfrELyzzfZNvEAcpAR03eGFBymI.jpg?scale-down-to=1024',
  },
  {
    id: 'priv-5',
    category: 'PRIVATE PARTY',
    label: 'Private Party 05',
    imageSrc:
      'https://framerusercontent.com/images/nYakIU6xF41e0nM1t0iMBCQsWU.jpg?scale-down-to=1024',
  },
  {
    id: 'priv-6',
    category: 'PRIVATE PARTY',
    label: 'Private Party 06',
    imageSrc:
      'https://framerusercontent.com/images/C3ydXclTskn8IMj53hM8UItOM.jpg?scale-down-to=1024',
  },
  {
    id: 'priv-7',
    category: 'PRIVATE PARTY',
    label: 'Private Party 07',
    imageSrc:
      'https://framerusercontent.com/images/9aT9xEINpaSRshjKS1jUtDlZY.jpg?scale-down-to=1024',
  },

  // Corporate Events (12 photos)
  {
    id: 'corp-1',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 01',
    imageSrc:
      'https://framerusercontent.com/images/IRB8wdfbeJG336LUJeQUcjX9IGg.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-2',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 02',
    imageSrc:
      'https://framerusercontent.com/images/ua4PTr4j06rh7A6HTqZfw6Jv9w.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'corp-3',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 03',
    imageSrc:
      'https://framerusercontent.com/images/oKLX6RssjEKx6ZAbYmwtCapFTA.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-4',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 04',
    imageSrc:
      'https://framerusercontent.com/images/aaAsBFm7LbN0V1KLFKzqKEHlIyM.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-5',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 05',
    imageSrc:
      'https://framerusercontent.com/images/LeoWekqTMxUJkYJYM2SkVb2UE.jpg?scale-down-to=1024',
    featuredInAll: true,
    wide: true,
  },
  {
    id: 'corp-6',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 06',
    imageSrc:
      'https://framerusercontent.com/images/I0F8EHIXUtCa9F72hyQHtFUrM.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-7',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 07',
    imageSrc:
      'https://framerusercontent.com/images/YPiPeFDXHJ1br8Uv8vAP1wYnuc.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-8',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 08',
    imageSrc:
      'https://framerusercontent.com/images/WKIqiYH3RbqeKdcHqWMJFu1xPA.jpg?scale-down-to=1024',
    wide: true,
  },
  {
    id: 'corp-9',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 09',
    imageSrc:
      'https://framerusercontent.com/images/r2YoHiOdvKlXf07tCmbulHwwnFw.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-10',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 10',
    imageSrc:
      'https://framerusercontent.com/images/NKz1hTBB8QiqoFJUNaeQtT7er90.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-11',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 11',
    imageSrc:
      'https://framerusercontent.com/images/nKHw4QyBU4U2pruYiFb2ZyfPibc.jpg?scale-down-to=1024',
  },
  {
    id: 'corp-12',
    category: 'CORPORATE EVENTS',
    label: 'Corporate Events 12',
    imageSrc:
      'https://framerusercontent.com/images/xwEq2nZx2LJ7yhbRBGfCmRhZds.jpg?scale-down-to=1024',
    wide: true,
  },

  // Seasonal Events (10 photos, Zinger Halloween 2026 & Holidays)
  {
    id: 'seas-1',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 01 · Zinger Halloween',
    imageSrc:
      'https://framerusercontent.com/images/eWNODvbRaTZFfM1SM5mruVzlw8.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'seas-2',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 02 · Zinger Halloween',
    imageSrc:
      'https://framerusercontent.com/images/t3MpRaKXeguAxVZUDVcDzq7Dik.jpg?scale-down-to=1024',
    featuredInAll: true,
  },
  {
    id: 'seas-3',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 03',
    imageSrc:
      'https://framerusercontent.com/images/lMfD1aFBeaDT9IyoVvbsACbIv8.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-4',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 04',
    imageSrc:
      'https://framerusercontent.com/images/HGmyYxFRG6yMEGW7gH6h5DUKd4.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-5',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 05',
    imageSrc:
      'https://framerusercontent.com/images/szxj7ONl9wGM2Xc3JUdI9xnuSFM.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-6',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 06',
    imageSrc:
      'https://framerusercontent.com/images/C1JRpE2fOj5Z3MfuNUclsBgksA.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-7',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 07',
    imageSrc:
      'https://framerusercontent.com/images/9epu1spNlEHAHUC8ggfrQhC8TM.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-8',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 08',
    imageSrc:
      'https://framerusercontent.com/images/iPARqMRaM9KKw8R9VwBNFQnCIw.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-9',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 09',
    imageSrc:
      'https://framerusercontent.com/images/5yf9AODCZ02jhaViDZs6ubSmg.jpg?scale-down-to=1024',
  },
  {
    id: 'seas-10',
    category: 'SEASONAL EVENTS',
    label: 'Seasonal Events 10',
    imageSrc:
      'https://framerusercontent.com/images/FYyQXePi37OC8RmvYYO326OzyTU.jpg?scale-down-to=1024',
  },
];

// 4-col x 2-row editorial grid: 6 portrait shots + 1 wide horizontal (`corp-5`)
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
}

export function GallerySection({
  items = ALL_GALLERY_ITEMS,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('ALL');

  const visibleItems =
    activeCategory === 'ALL'
      ? FEATURED_ALL_ORDER.map((id) => items.find((it) => it.id === id)).filter(
          (it): it is GalleryItem => Boolean(it),
        )
      : items.filter((item) => item.category === activeCategory);

  return (
    <section
      id="gallery"
      className="gal-section"
      aria-labelledby="gal-heading"
    >
      <div className="gal-inner">
        <header className="gal-header">
          <h2 id="gal-heading" className="gal-brand">
            GALLERY
          </h2>
          <p className="gal-subtitle">
            Moments From the Booth · Hong Kong ({items.length} Photos)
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
                src="/images/hershe-logo.png"
                alt="Hershe Choco emblem"
                width={220}
                height={220}
                loading="lazy"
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
                />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
