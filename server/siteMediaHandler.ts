import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { del, list, put } from '@vercel/blob';
import { requireAdminSession, type AdminEnvConfig } from './adminAuth.js';
import { isOriginAllowed, readJsonBody, sendJson } from './httpUtils.js';

export interface SiteMediaEnvConfig extends AdminEnvConfig {
  blobReadWriteToken?: string;
}

const BLOB_CONFIG_PATH = 'config/site-media.json';
const LOCAL_CONFIG_PATH = path.resolve(
  process.cwd(),
  'server/.local-media-config.json',
);
const LOCAL_UPLOADS_DIR = path.resolve(process.cwd(), 'public/uploads');

const ALLOWED_GALLERY_CATEGORIES = new Set([
  'BAR & CLUB SCENE',
  'PRIVATE PARTY',
  'CORPORATE EVENTS',
  'SEASONAL EVENTS',
]);

function isSafeUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const t = url.trim();
  if (!t || t.length > 2048) return false;
  return (
    t.startsWith('https://') || t.startsWith('http://') || t.startsWith('/')
  );
}

function cleanText(value: unknown, fallback: string, maxLen = 400): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/\0+/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
}

function cleanId(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 80);
  return cleaned || fallback;
}

function sanitizeConfig(raw: Record<string, unknown>): Record<string, unknown> {
  const heroIn =
    raw.hero && typeof raw.hero === 'object'
      ? (raw.hero as Record<string, unknown>)
      : {};
  const aboutIn =
    raw.about && typeof raw.about === 'object'
      ? (raw.about as Record<string, unknown>)
      : {};
  const ytIn =
    raw.youtube && typeof raw.youtube === 'object'
      ? (raw.youtube as Record<string, unknown>)
      : {};
  const bkIn =
    raw.booking && typeof raw.booking === 'object'
      ? (raw.booking as Record<string, unknown>)
      : {};

  const workIn = Array.isArray(raw.workItems) ? raw.workItems.slice(0, 24) : [];
  const setsIn = Array.isArray(raw.liveSets) ? raw.liveSets.slice(0, 24) : [];
  const galIn = Array.isArray(raw.galleryItems)
    ? raw.galleryItems.slice(0, 120)
    : [];
  const mixIn = Array.isArray(raw.mixes) ? raw.mixes.slice(0, 40) : [];

  return {
    hero: {
      modelSrc: isSafeUrl(heroIn.modelSrc)
        ? heroIn.modelSrc.trim()
        : '/images/hero-portrait-hershe.png',
      modelAlt: cleanText(heroIn.modelAlt, 'DJ Hershe Choco portrait', 180),
    },
    about: {
      portraitSrc: isSafeUrl(aboutIn.portraitSrc)
        ? aboutIn.portraitSrc.trim()
        : '/images/about-hershe.jpg',
      portraitAlt: cleanText(
        aboutIn.portraitAlt,
        'Hershe Choco leaning against vinyl record shelves in leather jacket',
        200,
      ),
      boothSrc: isSafeUrl(aboutIn.boothSrc)
        ? aboutIn.boothSrc.trim()
        : '/images/hershe-music.jpg',
      boothAlt: cleanText(
        aboutIn.boothAlt,
        'Hershe Choco portrait beside vinyl record crates',
        200,
      ),
    },
    youtube: {
      clipVideoSrc: isSafeUrl(ytIn.clipVideoSrc)
        ? ytIn.clipVideoSrc.trim()
        : '/videos/live-hk-clip.mp4',
      posterSrc: isSafeUrl(ytIn.posterSrc)
        ? ytIn.posterSrc.trim()
        : 'https://i.ytimg.com/vi/FMSy4EOaUGw/sddefault.jpg',
      liveVideoUrl: isSafeUrl(ytIn.liveVideoUrl)
        ? ytIn.liveVideoUrl.trim()
        : 'https://www.youtube.com/@hershemix',
    },
    booking: {
      heroVideoSrc: isSafeUrl(bkIn.heroVideoSrc)
        ? bkIn.heroVideoSrc.trim()
        : '/videos/contact-hero-hershe.mp4',
      heroPosterSrc: isSafeUrl(bkIn.heroPosterSrc)
        ? bkIn.heroPosterSrc.trim()
        : '/images/contact-hero-hershe.jpg',
      youtubeVideoId: cleanText(bkIn.youtubeVideoId, 'FMSy4EOaUGw', 40),
    },
    workItems: workIn
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object'),
      )
      .map((item, idx) => ({
        id: cleanId(item.id, `work-${idx + 1}`),
        title: cleanText(item.title, 'DJ SERVICE', 120),
        description: cleanText(item.description, '', 600),
        imageSrc: isSafeUrl(item.imageSrc) ? item.imageSrc.trim() : '',
        imageAlt: cleanText(item.imageAlt, 'DJ Hershe event photo', 200),
      }))
      .filter((item) => Boolean(item.imageSrc)),
    liveSets: setsIn
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object'),
      )
      .map((item, idx) => ({
        id: cleanId(item.id, `set-${idx + 1}`),
        clientName: cleanText(item.clientName, 'Live DJ Set', 120),
        details: cleanText(item.details, '', 600),
        videoSrc: isSafeUrl(item.videoSrc) ? item.videoSrc.trim() : '',
        posterSrc: isSafeUrl(item.posterSrc) ? item.posterSrc.trim() : '',
      }))
      .filter((item) => Boolean(item.videoSrc)),
    galleryItems: galIn
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object'),
      )
      .map((item, idx) => {
        const cat =
          typeof item.category === 'string' &&
          ALLOWED_GALLERY_CATEGORIES.has(item.category)
            ? item.category
            : 'BAR & CLUB SCENE';
        return {
          id: cleanId(item.id, `gal-${idx + 1}`),
          category: cat,
          label: cleanText(item.label, `Gallery Photo ${idx + 1}`, 160),
          imageSrc: isSafeUrl(item.imageSrc) ? item.imageSrc.trim() : '',
          featuredInAll: Boolean(item.featuredInAll),
          wide: Boolean(item.wide),
        };
      })
      .filter((item) => Boolean(item.imageSrc)),
    mixes: mixIn
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object'),
      )
      .map((item, idx) => ({
        id: cleanId(item.id, `mix-${idx + 1}`),
        genres: cleanText(item.genres, 'OPEN FORMAT', 120),
        filterGenres: Array.isArray(item.filterGenres)
          ? item.filterGenres
              .filter((g): g is string => typeof g === 'string' && Boolean(g.trim()))
              .slice(0, 8)
          : ['OPEN FORMAT'],
        headline: cleanText(item.headline, 'HERSHE MIX', 120),
        listTitle: cleanText(item.listTitle, 'Hershe Mix', 120),
        title: cleanText(item.title, 'Hershe Edit', 180),
        duration: cleanText(item.duration, '00:00', 20),
        durationSeconds:
          typeof item.durationSeconds === 'number' &&
          Number.isFinite(item.durationSeconds)
            ? Math.max(0, Math.round(item.durationSeconds))
            : 0,
        coverSrc: isSafeUrl(item.coverSrc) ? item.coverSrc.trim() : '',
        mixcloudKey: cleanText(item.mixcloudKey, '', 240),
        mixcloudUrl: isSafeUrl(item.mixcloudUrl)
          ? item.mixcloudUrl.trim()
          : 'https://www.mixcloud.com/hershemusic/',
      }))
      .filter((item) => Boolean(item.coverSrc) && Boolean(item.mixcloudKey)),
    updatedAt: new Date().toISOString(),
  };
}

function getBlobToken(env?: SiteMediaEnvConfig): string {
  return (
    env?.blobReadWriteToken ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    ''
  ).trim();
}

export async function handleSiteMedia(
  req: IncomingMessage,
  res: ServerResponse,
  env?: SiteMediaEnvConfig,
): Promise<void> {
  const blobToken = getBlobToken(env);

  if (req.method === 'GET') {
    try {
      if (blobToken) {
        const result = await list({
          prefix: BLOB_CONFIG_PATH,
          limit: 1,
          token: blobToken,
        });
        const match = result.blobs.find((b) => b.pathname === BLOB_CONFIG_PATH);
        if (!match) {
          sendJson(res, 200, { ok: true, source: 'default', config: null });
          return;
        }
        const response = await fetch(`${match.url}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          sendJson(res, 200, { ok: true, source: 'default', config: null });
          return;
        }
        const config = (await response.json()) as Record<string, unknown>;
        sendJson(res, 200, { ok: true, source: 'blob', config });
        return;
      }

      try {
        const raw = await fs.readFile(LOCAL_CONFIG_PATH, 'utf8');
        const config = JSON.parse(raw) as Record<string, unknown>;
        sendJson(res, 200, { ok: true, source: 'local', config });
      } catch {
        sendJson(res, 200, { ok: true, source: 'default', config: null });
      }
    } catch {
      sendJson(res, 200, { ok: true, source: 'default', config: null });
    }
    return;
  }

  if (!isOriginAllowed(req)) {
    sendJson(res, 403, { ok: false, error: 'Forbidden origin.' });
    return;
  }

  if (!requireAdminSession(req, res, env)) {
    return;
  }

  if (req.method === 'PUT') {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.toLowerCase().includes('application/json')) {
      sendJson(res, 415, {
        ok: false,
        error: 'Content-Type must be application/json.',
      });
      return;
    }

    let rawBody: Record<string, unknown>;
    try {
      rawBody = await readJsonBody<Record<string, unknown>>(req, 1024 * 1024);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Invalid site media JSON body.' });
      return;
    }

    const sanitized = sanitizeConfig(rawBody);
    const serialized = JSON.stringify(sanitized, null, 2);

    try {
      if (blobToken) {
        await put(BLOB_CONFIG_PATH, serialized, {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          contentType: 'application/json; charset=utf-8',
          cacheControlMaxAge: 0,
          token: blobToken,
        });
        sendJson(res, 200, { ok: true, source: 'blob', config: sanitized });
        return;
      }

      await fs.mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
      await fs.writeFile(LOCAL_CONFIG_PATH, serialized, 'utf8');
      sendJson(res, 200, { ok: true, source: 'local', config: sanitized });
    } catch {
      sendJson(res, 500, {
        ok: false,
        error: 'Unable to persist media configuration.',
      });
    }
    return;
  }

  if (req.method === 'DELETE') {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    if (reqUrl.searchParams.get('reset') === '1') {
      try {
        if (blobToken) {
          const result = await list({
            prefix: BLOB_CONFIG_PATH,
            limit: 1,
            token: blobToken,
          });
          if (result.blobs[0]) {
            await del(result.blobs[0].url, { token: blobToken });
          }
        } else {
          await fs.rm(LOCAL_CONFIG_PATH, { force: true });
        }
        sendJson(res, 200, { ok: true, reset: true });
      } catch {
        sendJson(res, 500, {
          ok: false,
          error: 'Failed to reset media configuration.',
        });
      }
      return;
    }

    let deleteBody: { url?: unknown } = {};
    try {
      deleteBody = await readJsonBody<{ url?: unknown }>(req, 16 * 1024);
    } catch {
      sendJson(res, 400, { ok: false, error: 'Missing asset URL to delete.' });
      return;
    }

    const targetUrl =
      typeof deleteBody.url === 'string' ? deleteBody.url.trim() : '';
    if (!targetUrl) {
      sendJson(res, 400, { ok: false, error: 'Invalid asset URL.' });
      return;
    }

    try {
      if (
        blobToken &&
        targetUrl.includes('.public.blob.vercel-storage.com/')
      ) {
        await del(targetUrl, { token: blobToken });
      } else if (targetUrl.startsWith('/uploads/')) {
        const filename = path.basename(targetUrl);
        if (filename && filename !== '.' && filename !== '..') {
          await fs.rm(path.join(LOCAL_UPLOADS_DIR, filename), { force: true });
        }
      }
      sendJson(res, 200, { ok: true });
    } catch {
      sendJson(res, 500, { ok: false, error: 'Unable to delete uploaded asset.' });
    }
    return;
  }

  res.setHeader('Allow', 'GET, PUT, DELETE');
  sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
}
