import { createContext, useContext } from 'react';
import { DEFAULT_SITE_MEDIA, type SiteMediaConfig } from '../data/siteMedia';

export interface SiteMediaContextValue {
  media: SiteMediaConfig;
  refreshMedia: () => Promise<void>;
  setMediaLocally: (next: SiteMediaConfig) => void;
}

export const SiteMediaContext = createContext<SiteMediaContextValue>({
  media: DEFAULT_SITE_MEDIA,
  refreshMedia: async () => {},
  setMediaLocally: () => {},
});

export function useSiteMedia(): SiteMediaContextValue {
  return useContext(SiteMediaContext);
}
