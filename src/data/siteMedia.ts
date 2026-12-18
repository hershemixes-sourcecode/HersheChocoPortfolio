export interface WorkItem {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export interface VideoCardItem {
  id: string;
  clientName: string;
  details: string;
  videoSrc: string;
  posterSrc: string;
}

export type GalleryCategory =
  | 'BAR & CLUB SCENE'
  | 'PRIVATE PARTY'
  | 'CORPORATE EVENTS'
  | 'SEASONAL EVENTS';

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  label: string;
  imageSrc: string;
  featuredInAll?: boolean;
  wide?: boolean;
}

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

export interface SiteMediaConfig {
  hero: {
    modelSrc: string;
    modelAlt: string;
  };
  about: {
    portraitSrc: string;
    portraitAlt: string;
    boothSrc: string;
    boothAlt: string;
  };
  youtube: {
    clipVideoSrc: string;
    posterSrc: string;
    liveVideoUrl: string;
  };
  booking: {
    heroVideoSrc: string;
    heroPosterSrc: string;
    youtubeVideoId: string;
  };
  workItems: WorkItem[];
  liveSets: VideoCardItem[];
  galleryItems: GalleryItem[];
  mixes: MixcloudTrack[];
  updatedAt?: string;
}

export const DEFAULT_SITE_MEDIA: SiteMediaConfig = {
  hero: {
    modelSrc: '/images/hero-portrait-hershe.png',
    modelAlt: 'DJ Hershe Choco portrait',
  },
  about: {
    portraitSrc: '/images/about-hershe.jpg',
    portraitAlt:
      'Hershe Choco leaning against vinyl record shelves in leather jacket',
    boothSrc: '/images/hershe-music.jpg',
    boothAlt: 'Hershe Choco portrait beside vinyl record crates',
  },
  youtube: {
    clipVideoSrc: '/videos/live-hk-clip.mp4',
    posterSrc: 'https://i.ytimg.com/vi/FMSy4EOaUGw/sddefault.jpg',
    liveVideoUrl: 'https://www.youtube.com/@hershemix',
  },
  booking: {
    heroVideoSrc: '/videos/contact-hero-hershe.mp4',
    heroPosterSrc: '/images/contact-hero-hershe.jpg',
    youtubeVideoId: 'FMSy4EOaUGw',
  },
  workItems: [
    {
      id: 'open-format-club-sets',
      title: 'OPEN FORMAT DJ SETS',
      description:
        'Deep, tech, electro, Afro and jazz house, UK garage, chill house, pop, K-pop, R&B, and indie mixed to suit your crowd and timeline.',
      imageSrc: '/images/work-open-format.jpg',
      imageAlt:
        'Pioneer DJ controller and illuminated deck screen for Open Format DJ sets',
    },
    {
      id: 'corporate-hotel-events',
      title: 'CORPORATE & HOTEL EVENTS',
      description:
        'Tailored soundtracks for ballroom galas, brand launches, and luxury hotel dinners, from the Hong Kong Disneyland Hotel to corporate stages.',
      imageSrc:
        'https://framerusercontent.com/images/WKIqiYH3RbqeKdcHqWMJFu1xPA.jpg?scale-down-to=1024',
      imageAlt: 'Hershe performing at a Hong Kong corporate ballroom gala',
    },
    {
      id: 'bars-club-nights',
      title: 'BARS & CLUB NIGHTS',
      description:
        'Reading the room in real time across Zinger, Yume Bar, Sonic Kitchen, Crushed Wine & Bar, and Gweilo to keep the dancefloor buzzing.',
      imageSrc: '/images/work-bars-clubs.jpg',
      imageAlt:
        'Hershe DJing beneath neon booth signage during a blue-lit bar night',
    },
    {
      id: 'weddings-private-parties',
      title: 'WEDDINGS & PRIVATE PARTIES',
      description:
        'Personalised playlists built around your favourite songs and special guest requests, shifting seamlessly from dinner to the last track.',
      imageSrc: '/images/work-weddings-parties.jpg',
      imageAlt:
        'Hershe DJing an intimate indoor set beneath neon signage for private parties',
    },
    {
      id: 'recorded-mixes-edits',
      title: 'RECORDED MIXES & HERSHE EDITS',
      description:
        'Every live set is recorded and edited by Hershe, spanning chill house dinners, jazz deep house, tech house, UKG, and Miami bass.',
      imageSrc:
        'https://framerusercontent.com/images/SQQpahMCA77Wna0tdFe6c28GTo.jpg?scale-down-to=1024',
      imageAlt: 'Studio vocal microphone and recorded DJ mix setup',
    },
    {
      id: 'consultation-crowd-engagement',
      title: 'CONSULTATION & CROWD ENGAGEMENT',
      description:
        'Every booking begins with a timeline & vibe consultation, delivered live with smooth genre transitions and interactive crowd energy.',
      imageSrc:
        'https://framerusercontent.com/images/vQvbTeFQC3WRYCRwh6dYSQ5qFIA.jpg?scale-down-to=1024',
      imageAlt:
        'Hershe connecting with an energetic dancefloor crowd during a live set',
    },
  ],
  liveSets: [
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
  ],
  galleryItems: [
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
  ],
  mixes: [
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
      mixcloudKey:
        '/hershemusic/gweilo-beer-hong-kong-uk-garage-basslinehershe/',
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
  ],
};

const SAFE_URL_PREFIXES = ['https://', 'http://', '/'] as const;

export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  return SAFE_URL_PREFIXES.some((prefix) => trimmed.startsWith(prefix));
}

export function mergeWithDefaultSiteMedia(
  partial: Partial<SiteMediaConfig> | null | undefined,
): SiteMediaConfig {
  if (!partial || typeof partial !== 'object') {
    return DEFAULT_SITE_MEDIA;
  }

  return {
    hero: {
      modelSrc:
        partial.hero?.modelSrc && isSafeMediaUrl(partial.hero.modelSrc)
          ? partial.hero.modelSrc
          : DEFAULT_SITE_MEDIA.hero.modelSrc,
      modelAlt:
        typeof partial.hero?.modelAlt === 'string' && partial.hero.modelAlt.trim()
          ? partial.hero.modelAlt
          : DEFAULT_SITE_MEDIA.hero.modelAlt,
    },
    about: {
      portraitSrc:
        partial.about?.portraitSrc && isSafeMediaUrl(partial.about.portraitSrc)
          ? partial.about.portraitSrc
          : DEFAULT_SITE_MEDIA.about.portraitSrc,
      portraitAlt:
        typeof partial.about?.portraitAlt === 'string' &&
        partial.about.portraitAlt.trim()
          ? partial.about.portraitAlt
          : DEFAULT_SITE_MEDIA.about.portraitAlt,
      boothSrc:
        partial.about?.boothSrc && isSafeMediaUrl(partial.about.boothSrc)
          ? partial.about.boothSrc
          : DEFAULT_SITE_MEDIA.about.boothSrc,
      boothAlt:
        typeof partial.about?.boothAlt === 'string' &&
        partial.about.boothAlt.trim()
          ? partial.about.boothAlt
          : DEFAULT_SITE_MEDIA.about.boothAlt,
    },
    youtube: {
      clipVideoSrc:
        partial.youtube?.clipVideoSrc &&
        isSafeMediaUrl(partial.youtube.clipVideoSrc)
          ? partial.youtube.clipVideoSrc
          : DEFAULT_SITE_MEDIA.youtube.clipVideoSrc,
      posterSrc:
        partial.youtube?.posterSrc && isSafeMediaUrl(partial.youtube.posterSrc)
          ? partial.youtube.posterSrc
          : DEFAULT_SITE_MEDIA.youtube.posterSrc,
      liveVideoUrl:
        partial.youtube?.liveVideoUrl &&
        isSafeMediaUrl(partial.youtube.liveVideoUrl)
          ? partial.youtube.liveVideoUrl
          : DEFAULT_SITE_MEDIA.youtube.liveVideoUrl,
    },
    booking: {
      heroVideoSrc:
        partial.booking?.heroVideoSrc &&
        isSafeMediaUrl(partial.booking.heroVideoSrc)
          ? partial.booking.heroVideoSrc
          : DEFAULT_SITE_MEDIA.booking.heroVideoSrc,
      heroPosterSrc:
        partial.booking?.heroPosterSrc &&
        isSafeMediaUrl(partial.booking.heroPosterSrc)
          ? partial.booking.heroPosterSrc
          : DEFAULT_SITE_MEDIA.booking.heroPosterSrc,
      youtubeVideoId:
        typeof partial.booking?.youtubeVideoId === 'string' &&
        partial.booking.youtubeVideoId.trim()
          ? partial.booking.youtubeVideoId.trim()
          : DEFAULT_SITE_MEDIA.booking.youtubeVideoId,
    },
    workItems: Array.isArray(partial.workItems)
      ? partial.workItems
      : DEFAULT_SITE_MEDIA.workItems,
    liveSets: Array.isArray(partial.liveSets)
      ? partial.liveSets
      : DEFAULT_SITE_MEDIA.liveSets,
    galleryItems: Array.isArray(partial.galleryItems)
      ? partial.galleryItems
      : DEFAULT_SITE_MEDIA.galleryItems,
    mixes: Array.isArray(partial.mixes)
      ? partial.mixes
      : DEFAULT_SITE_MEDIA.mixes,
    updatedAt:
      typeof partial.updatedAt === 'string' ? partial.updatedAt : undefined,
  };
}
