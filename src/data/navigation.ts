export type SiteRoutePath =
  | '/'
  | '/about'
  | '/music'
  | '/services'
  | '/gallery'
  | '/faq'
  | '/booking'
  | '/shop';

export interface SiteNavItem {
  label: string;
  href: string;
  route?: SiteRoutePath;
}

export const SITE_NAV_ITEMS: readonly SiteNavItem[] = [
  { label: 'Home', href: '/', route: '/' },
  { label: 'About', href: '/about', route: '/about' },
  { label: 'Music & Mixes', href: '/music', route: '/music' },
  { label: 'DJ Services', href: '/services', route: '/services' },
  { label: 'Gallery', href: '/gallery', route: '/gallery' },
  { label: 'Book', href: '/booking', route: '/booking' },
  { label: 'Shop', href: 'https://shop.hersheofficial.com' },
] as const;

export const MOBILE_DOCK_ITEMS: readonly SiteNavItem[] = [
  { label: 'Home', href: '/', route: '/' },
  { label: 'Music', href: '/music', route: '/music' },
  { label: 'Services', href: '/services', route: '/services' },
  { label: 'Book', href: '/booking', route: '/booking' },
] as const;
