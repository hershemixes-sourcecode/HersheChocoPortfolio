import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  DEFAULT_SITE_MEDIA,
  mergeWithDefaultSiteMedia,
  type SiteMediaConfig,
} from '../data/siteMedia';
import { SiteMediaContext } from './useSiteMedia';

export function SiteMediaProvider({ children }: { children: ReactNode }) {
  const [media, setMedia] = useState<SiteMediaConfig>(DEFAULT_SITE_MEDIA);

  const refreshMedia = useCallback(async () => {
    try {
      const response = await fetch('/api/site-media', { cache: 'no-store' });
      if (!response.ok) return;
      const data = (await response.json()) as {
        ok?: boolean;
        config?: Partial<SiteMediaConfig> | null;
      };
      if (data.ok) {
        setMedia(mergeWithDefaultSiteMedia(data.config));
      }
    } catch {
      // Keep default site media seamlessly if API is unreachable
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/site-media', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { ok?: boolean; config?: Partial<SiteMediaConfig> | null } | null) => {
        if (active && data?.ok) {
          setMedia(mergeWithDefaultSiteMedia(data.config));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <SiteMediaContext.Provider
      value={{
        media,
        refreshMedia,
        setMediaLocally: setMedia,
      }}
    >
      {children}
    </SiteMediaContext.Provider>
  );
}
