import { useMemo, useEffect, useState } from 'react';
import { put as putBlobClient } from '@vercel/blob/client';
import {
  DEFAULT_SITE_MEDIA,
  mergeWithDefaultSiteMedia,
  type GalleryCategory,
  type GalleryItem,
  type SiteMediaConfig,
  type VideoCardItem,
  type WorkItem,
} from '../data/siteMedia';
import { useSiteMedia } from '../context/useSiteMedia';
import { StudioSelect } from '../components/StudioSelect';
import './AdminPortalPage.css';

type AdminTab = 'gallery' | 'sets' | 'portraits' | 'work' | 'video';

const GALLERY_CATEGORIES: readonly GalleryCategory[] = [
  'BAR & CLUB SCENE',
  'PRIVATE PARTY',
  'CORPORATE EVENTS',
  'SEASONAL EVENTS',
];

const GALLERY_CATEGORY_OPTIONS = GALLERY_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

async function uploadMediaFile(
  file: File,
  kind: 'image' | 'video',
  folder: string,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const tokenRes = await fetch('/api/admin-upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: file.name,
      kind,
      folder,
    }),
  });

  const tokenData = (await tokenRes.json().catch(() => null)) as {
    ok?: boolean;
    mode?: 'blob' | 'local-required';
    clientToken?: string;
    pathname?: string;
    error?: string;
  } | null;

  if (!tokenRes.ok || !tokenData?.ok) {
    throw new Error(tokenData?.error || 'Upload authorization failed.');
  }

  if (
    tokenData.mode === 'blob' &&
    tokenData.clientToken &&
    tokenData.pathname
  ) {
    const blob = await putBlobClient(tokenData.pathname, file, {
      access: 'public',
      token: tokenData.clientToken,
      multipart: file.size > 4 * 1024 * 1024,
      onUploadProgress: (evt) => {
        if (onProgress && Number.isFinite(evt.percentage)) {
          onProgress(Math.round(evt.percentage));
        }
      },
    });
    return blob.url;
  }

  const localRes = await fetch('/api/admin-upload', {
    method: 'POST',
    headers: {
      'Content-Type':
        file.type ||
        (kind === 'video' ? 'video/mp4' : 'application/octet-stream'),
      'X-Upload-Filename': encodeURIComponent(file.name),
    },
    body: file,
  });

  const localData = (await localRes.json().catch(() => null)) as {
    ok?: boolean;
    url?: string;
    error?: string;
  } | null;

  if (!localRes.ok || !localData?.ok || !localData.url) {
    throw new Error(localData?.error || 'Unable to upload file.');
  }
  onProgress?.(100);
  return localData.url;
}

export default function AdminPortalPage() {
  const { media, setMediaLocally, refreshMedia } = useSiteMedia();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState<string | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('gallery');
  const [draftState, setDraftState] = useState<SiteMediaConfig>(media);
  const [isDirty, setIsDirty] = useState(false);
  const draft = isDirty ? draftState : media;
  const [isSaving, setIsSaving] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'error';
    text: string;
  } | null>(null);

  // Gallery filter + search + New Photo form state
  const [galleryFilter, setGalleryFilter] = useState<'ALL' | GalleryCategory>(
    'ALL',
  );
  const [gallerySearch, setGallerySearch] = useState('');
  const [previewVideos, setPreviewVideos] = useState<Record<string, boolean>>(
    {},
  );
  const [newPhotoCategory, setNewPhotoCategory] =
    useState<GalleryCategory>('BAR & CLUB SCENE');
  const [newPhotoLabel, setNewPhotoLabel] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoFeatured, setNewPhotoFeatured] = useState(true);
  const [newPhotoWide, setNewPhotoWide] = useState(false);

  // New Live Set form state
  const [newSetName, setNewSetName] = useState('');
  const [newSetDetails, setNewSetDetails] = useState('');
  const [newSetVideoUrl, setNewSetVideoUrl] = useState('');
  const [newSetPosterUrl, setNewSetPosterUrl] = useState('');

  // New Work card form state
  const [newWorkTitle, setNewWorkTitle] = useState('');
  const [newWorkDesc, setNewWorkDesc] = useState('');
  const [newWorkImageUrl, setNewWorkImageUrl] = useState('');

  const syncFromLive = () => {
    setDraftState(media);
    setIsDirty(false);
  };

  useEffect(() => {
    let active = true;
    const robotsMeta = document.createElement('meta');
    robotsMeta.name = 'robots';
    robotsMeta.content = 'noindex, nofollow';
    document.head.appendChild(robotsMeta);
    document.documentElement.classList.add('is-admin-page');

    (async () => {
      try {
        const res = await fetch('/api/admin-auth', { cache: 'no-store' });
        const data = (await res.json().catch(() => null)) as {
          authenticated?: boolean;
          user?: string | null;
        } | null;
        if (!active) return;
        setAuthenticated(Boolean(data?.authenticated));
        setAdminUser(data?.user ?? null);
      } catch {
        if (!active) return;
        setAuthenticated(false);
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();

    return () => {
      active = false;
      robotsMeta.remove();
      document.documentElement.classList.remove('is-admin-page');
    };
  }, []);

  const updateDraft = (
    updater: (prev: SiteMediaConfig) => SiteMediaConfig,
  ) => {
    setDraftState((prev) => updater(isDirty ? prev : media));
    setIsDirty(true);
    setStatusMessage(null);
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        user?: string | null;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setLoginError(data?.error || 'Invalid credentials.');
        return;
      }
      setAuthenticated(true);
      setAdminUser(data.user ?? username);
      setPassword('');
      await refreshMedia();
    } catch {
      setLoginError('Network error signing in. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin-auth', { method: 'DELETE' }).catch(() => {});
    setAuthenticated(false);
    setAdminUser(null);
    setIsDirty(false);
    setStatusMessage(null);
  };

  const handleSaveLive = async () => {
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/site-media', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        config?: Partial<SiteMediaConfig>;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        if (res.status === 401) {
          setAuthenticated(false);
        }
        setStatusMessage({
          type: 'error',
          text: data?.error || 'Could not save changes.',
        });
        return;
      }
      const next = mergeWithDefaultSiteMedia(data.config);
      setDraftState(next);
      setMediaLocally(next);
      setIsDirty(false);
      setStatusMessage({
        type: 'ok',
        text: 'Changes saved and published live across the portfolio.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while saving changes.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        'Reset all photos, videos, and captions back to the built-in portfolio defaults?',
      )
    ) {
      return;
    }
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/site-media?reset=1', { method: 'DELETE' });
      if (!res.ok) {
        setStatusMessage({
          type: 'error',
          text: 'Failed to reset site media.',
        });
        return;
      }
      setDraftState(DEFAULT_SITE_MEDIA);
      setMediaLocally(DEFAULT_SITE_MEDIA);
      setIsDirty(false);
      setStatusMessage({
        type: 'ok',
        text: 'All sections restored to built-in default photos and videos.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error resetting defaults.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const runUpload = async (
    file: File,
    kind: 'image' | 'video',
    folder: string,
    onDone: (url: string) => void,
  ) => {
    setStatusMessage(null);
    setUploadStatus(`Uploading ${file.name}... 0%`);
    try {
      const url = await uploadMediaFile(file, kind, folder, (pct) => {
        setUploadStatus(`Uploading ${file.name}... ${pct}%`);
      });
      onDone(url);
      setUploadStatus(null);
      setStatusMessage({
        type: 'ok',
        text: `Uploaded ${file.name}. Click "Save & Publish" to update the live site.`,
      });
    } catch (err) {
      setUploadStatus(null);
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload failed.',
      });
    }
  };

  const togglePreview = (id: string) => {
    setPreviewVideos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredGallery = useMemo(() => {
    const query = gallerySearch.trim().toLowerCase();
    return draft.galleryItems.filter((item) => {
      if (galleryFilter !== 'ALL' && item.category !== galleryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.label.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    });
  }, [draft.galleryItems, galleryFilter, gallerySearch]);

  const handleAddGalleryPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoUrl.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Please upload an image or paste an image URL first.',
      });
      return;
    }
    const nextItem: GalleryItem = {
      id: makeId('gal'),
      category: newPhotoCategory,
      label:
        newPhotoLabel.trim() ||
        `${newPhotoCategory} · ${draft.galleryItems.length + 1}`,
      imageSrc: newPhotoUrl.trim(),
      featuredInAll: newPhotoFeatured,
      wide: newPhotoWide,
    };
    updateDraft((prev) => ({
      ...prev,
      galleryItems: [nextItem, ...prev.galleryItems],
    }));
    setNewPhotoLabel('');
    setNewPhotoUrl('');
    setNewPhotoWide(false);
  };

  const handleAddLiveSet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSetName.trim() || !newSetVideoUrl.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Provide a venue name and upload/enter a video URL.',
      });
      return;
    }
    const nextSet: VideoCardItem = {
      id: makeId('set'),
      clientName: newSetName.trim(),
      details: newSetDetails.trim() || 'Live open-format DJ set in Hong Kong.',
      videoSrc: newSetVideoUrl.trim(),
      posterSrc: newSetPosterUrl.trim() || draft.about.portraitSrc,
    };
    updateDraft((prev) => ({
      ...prev,
      liveSets: [...prev.liveSets, nextSet],
    }));
    setNewSetName('');
    setNewSetDetails('');
    setNewSetVideoUrl('');
    setNewSetPosterUrl('');
  };

  const handleAddWorkItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkTitle.trim() || !newWorkImageUrl.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Provide a card title and upload/enter a photo URL.',
      });
      return;
    }
    const nextWork: WorkItem = {
      id: makeId('work'),
      title: newWorkTitle.trim().toUpperCase(),
      description: newWorkDesc.trim() || 'Custom open-format DJ service.',
      imageSrc: newWorkImageUrl.trim(),
      imageAlt: `${newWorkTitle.trim()} — Hershe Choco`,
    };
    updateDraft((prev) => ({
      ...prev,
      workItems: [...prev.workItems, nextWork],
    }));
    setNewWorkTitle('');
    setNewWorkDesc('');
    setNewWorkImageUrl('');
  };

  if (checkingAuth) {
    return (
      <main className="adm-shell adm-shell--center">
        <p className="adm-loading">Verifying studio session...</p>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="adm-shell adm-shell--center">
        <div className="adm-login-card">
          <div className="adm-login-brand">
            <img
              src="/images/hershe-logo.png"
              alt="Hershe Choco"
              width={48}
              height={48}
            />
            <div>
              <p className="adm-kicker">PRIVATE ACCESS ONLY</p>
              <h1 className="adm-login-title">HERSHE STUDIO VAULT</h1>
            </div>
          </div>

          <p className="adm-login-sub">
            Sign in to add, replace, or delete portfolio photos and videos.
          </p>

          <form className="adm-login-form" onSubmit={handleLogin}>
            <label className="adm-field">
              <span>Username or Email</span>
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="hershe"
              />
            </label>

            <label className="adm-field">
              <span>Password</span>
              <div className="adm-pass-wrap">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter studio password"
                />
                <button
                  type="button"
                  className="adm-pass-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            {loginError && (
              <p className="adm-alert adm-alert--error" role="alert">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="adm-btn adm-btn--primary adm-btn--full"
              disabled={loggingIn}
            >
              {loggingIn ? 'Signing in...' : 'Enter Studio Admin'}
            </button>
          </form>

          <a className="adm-back-link" href="/">
            ← Return to public portfolio
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="adm-shell">
      <header className="adm-topbar">
        <div className="adm-topbar-left">
          <img
            src="/images/hershe-logo.png"
            alt="Hershe Choco"
            width={36}
            height={36}
          />
          <div className="adm-topbar-copy">
            <h1 className="adm-topbar-title">HERSHE MEDIA STUDIO</h1>
            <p className="adm-topbar-meta">
              <span
                className={`adm-status-dot ${isDirty ? 'is-dirty' : ''}`}
                aria-hidden="true"
              />
              <span>
                Signed in as {adminUser || 'hershe'} ·{' '}
                {isDirty ? 'Unsaved changes' : 'All changes synced'}
              </span>
            </p>
          </div>
        </div>

        <div className="adm-topbar-actions">
          {isDirty && (
            <button
              type="button"
              className="adm-btn adm-btn--ghost"
              onClick={syncFromLive}
              disabled={isSaving}
            >
              Discard
            </button>
          )}
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            onClick={handleSaveLive}
            disabled={isSaving || !isDirty}
          >
            {isSaving ? 'Publishing...' : 'Save & Publish'}
          </button>
          <a className="adm-btn adm-btn--ghost" href="/" target="_blank" rel="noreferrer">
            View Site
          </a>
          <button
            type="button"
            className="adm-btn adm-btn--danger"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </header>

      <div className="adm-container">
        {(uploadStatus || statusMessage) && (
          <div className="adm-banner-stack" role="status" aria-live="polite">
            {uploadStatus && (
              <p className="adm-alert adm-alert--info">{uploadStatus}</p>
            )}
            {statusMessage && (
              <p
                className={`adm-alert ${
                  statusMessage.type === 'error'
                    ? 'adm-alert--error'
                    : 'adm-alert--ok'
                }`}
              >
                {statusMessage.text}
              </p>
            )}
          </div>
        )}

        <nav className="adm-tabs" role="tablist" aria-label="Media sections">
          {(
            [
              ['gallery', `Gallery (${draft.galleryItems.length})`],
              ['sets', `Live Sets (${draft.liveSets.length})`],
              ['portraits', 'Hero & About'],
              ['work', `Work & Mixes`],
              ['video', 'YouTube & Booking'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`adm-tab ${activeTab === id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* TAB 1: GALLERY PHOTOS */}
        {activeTab === 'gallery' && (
          <section className="adm-section" aria-label="Manage Gallery Photos">
            <form className="adm-panel" onSubmit={handleAddGalleryPhoto}>
              <div className="adm-panel-head">
                <h2 className="adm-panel-title">Add New Gallery Photo</h2>
                <p className="adm-panel-hint">
                  Paste an image URL or upload directly from your device.
                </p>
              </div>
              <div className="adm-form-grid">
                <StudioSelect
                  label="Category"
                  value={newPhotoCategory}
                  options={GALLERY_CATEGORY_OPTIONS}
                  onChange={setNewPhotoCategory}
                />

                <label className="adm-field">
                  <span>Caption / Label</span>
                  <input
                    type="text"
                    value={newPhotoLabel}
                    onChange={(e) => setNewPhotoLabel(e.target.value)}
                    placeholder="e.g. Zinger HK Night 03"
                  />
                </label>

                <div className="adm-field adm-field--full">
                  <span className="adm-field-label">Image URL or Upload</span>
                  <div className="adm-url-upload-row">
                    <input
                      type="text"
                      aria-label="Image URL"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      placeholder="https://... or upload an image file"
                    />
                    <label className="adm-upload-btn">
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(
                              file,
                              'image',
                              'gallery',
                              setNewPhotoUrl,
                            );
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="adm-form-footer">
                <div className="adm-checks">
                  <label className="adm-check">
                    <input
                      type="checkbox"
                      checked={newPhotoFeatured}
                      onChange={(e) => setNewPhotoFeatured(e.target.checked)}
                    />
                    <span>Show in &ldquo;ALL&rdquo; view</span>
                  </label>
                  <label className="adm-check">
                    <input
                      type="checkbox"
                      checked={newPhotoWide}
                      onChange={(e) => setNewPhotoWide(e.target.checked)}
                    />
                    <span>Wide 2-col frame</span>
                  </label>
                </div>

                <button type="submit" className="adm-btn adm-btn--primary">
                  + Add Photo to Gallery
                </button>
              </div>
            </form>

            <div className="adm-toolbar">
              <div className="adm-filter-bar" role="group" aria-label="Filter gallery by category">
                {(['ALL', ...GALLERY_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={galleryFilter === cat}
                    className={`adm-pill ${galleryFilter === cat ? 'is-active' : ''}`}
                    onClick={() => setGalleryFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="adm-search"
                aria-label="Search gallery photos"
                placeholder="Search caption or category..."
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
              />
            </div>

            {filteredGallery.length === 0 ? (
              <p className="adm-empty">
                No gallery photos match your current filter or search.
              </p>
            ) : (
              <div className="adm-cards-grid">
                {filteredGallery.map((item) => (
                  <article key={item.id} className="adm-card">
                    <div className="adm-thumb-wrap">
                      <img src={item.imageSrc} alt={item.label} loading="lazy" />
                    </div>
                    <div className="adm-card-fields">
                      <label className="adm-field">
                        <span>Label</span>
                        <input
                          type="text"
                          value={item.label}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              galleryItems: prev.galleryItems.map((it) =>
                                it.id === item.id ? { ...it, label: val } : it,
                              ),
                            }));
                          }}
                        />
                      </label>
                      <StudioSelect
                        label="Category"
                        value={item.category}
                        options={GALLERY_CATEGORY_OPTIONS}
                        onChange={(val) => {
                          updateDraft((prev) => ({
                            ...prev,
                            galleryItems: prev.galleryItems.map((it) =>
                              it.id === item.id ? { ...it, category: val } : it,
                            ),
                          }));
                        }}
                      />
                      <label className="adm-field">
                        <span>Photo URL</span>
                        <input
                          type="text"
                          value={item.imageSrc}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              galleryItems: prev.galleryItems.map((it) =>
                                it.id === item.id
                                  ? { ...it, imageSrc: val }
                                  : it,
                              ),
                            }));
                          }}
                        />
                      </label>
                      <div className="adm-checks">
                        <label className="adm-check">
                          <input
                            type="checkbox"
                            checked={Boolean(item.featuredInAll)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              updateDraft((prev) => ({
                                ...prev,
                                galleryItems: prev.galleryItems.map((it) =>
                                  it.id === item.id
                                    ? { ...it, featuredInAll: checked }
                                    : it,
                                ),
                              }));
                            }}
                          />
                          <span>Featured</span>
                        </label>
                        <label className="adm-check">
                          <input
                            type="checkbox"
                            checked={Boolean(item.wide)}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              updateDraft((prev) => ({
                                ...prev,
                                galleryItems: prev.galleryItems.map((it) =>
                                  it.id === item.id
                                    ? { ...it, wide: checked }
                                    : it,
                                ),
                              }));
                            }}
                          />
                          <span>Wide</span>
                        </label>
                      </div>
                    </div>
                    <div className="adm-card-actions">
                      <div className="adm-card-actions-group">
                        <label className="adm-upload-btn adm-upload-btn--sm">
                          <span>Replace Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void runUpload(
                                  file,
                                  'image',
                                  'gallery',
                                  (url) => {
                                    updateDraft((prev) => ({
                                      ...prev,
                                      galleryItems: prev.galleryItems.map(
                                        (it) =>
                                          it.id === item.id
                                            ? { ...it, imageSrc: url }
                                            : it,
                                      ),
                                    }));
                                  },
                                );
                              }
                              e.currentTarget.value = '';
                            }}
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger adm-btn--sm"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            galleryItems: prev.galleryItems.filter(
                              (it) => it.id !== item.id,
                            ),
                          }))
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: LIVE SETS & REELS */}
        {activeTab === 'sets' && (
          <section className="adm-section" aria-label="Manage Live Sets Videos">
            <form className="adm-panel" onSubmit={handleAddLiveSet}>
              <div className="adm-panel-head">
                <h2 className="adm-panel-title">Add New Live Set Reel</h2>
                <p className="adm-panel-hint">
                  Upload MP4/WebM reels with a crisp cover poster image.
                </p>
              </div>
              <div className="adm-form-grid adm-form-grid--asymmetric">
                <label className="adm-field">
                  <span>Venue / Event Name</span>
                  <input
                    type="text"
                    value={newSetName}
                    onChange={(e) => setNewSetName(e.target.value)}
                    placeholder="e.g. Central Rooftop HK"
                  />
                </label>

                <label className="adm-field">
                  <span>Description</span>
                  <input
                    type="text"
                    value={newSetDetails}
                    onChange={(e) => setNewSetDetails(e.target.value)}
                    placeholder="Set vibe & genre highlights..."
                  />
                </label>

                <div className="adm-field adm-field--full">
                  <span className="adm-field-label">Video URL (MP4 / WebM)</span>
                  <div className="adm-url-upload-row">
                    <input
                      type="text"
                      aria-label="Video URL"
                      value={newSetVideoUrl}
                      onChange={(e) => setNewSetVideoUrl(e.target.value)}
                      placeholder="https://... or upload video file"
                    />
                    <label className="adm-upload-btn">
                      <span>Upload Video</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(
                              file,
                              'video',
                              'reels',
                              setNewSetVideoUrl,
                            );
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="adm-field adm-field--full">
                  <span className="adm-field-label">Cover Poster Image URL</span>
                  <div className="adm-url-upload-row">
                    <input
                      type="text"
                      aria-label="Cover Poster Image URL"
                      value={newSetPosterUrl}
                      onChange={(e) => setNewSetPosterUrl(e.target.value)}
                      placeholder="https://... or upload cover photo"
                    />
                    <label className="adm-upload-btn">
                      <span>Upload Cover</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(
                              file,
                              'image',
                              'reels-posters',
                              setNewSetPosterUrl,
                            );
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div className="adm-form-footer">
                <span className="adm-panel-hint">
                  Tip: Vertical 9:16 clips look best in the mobile Live Sets grid.
                </span>
                <button type="submit" className="adm-btn adm-btn--primary">
                  + Add Live Set Reel
                </button>
              </div>
            </form>

            <div className="adm-cards-grid">
              {draft.liveSets.map((reel) => {
                const isPreviewing = Boolean(previewVideos[reel.id]);
                return (
                  <article key={reel.id} className="adm-card">
                    <div className="adm-thumb-wrap adm-thumb-wrap--video">
                      {isPreviewing ? (
                        <>
                          <video
                            src={reel.videoSrc}
                            poster={reel.posterSrc}
                            controls
                            autoPlay
                            playsInline
                          />
                          <button
                            type="button"
                            className="adm-preview-btn adm-preview-btn--top"
                            aria-label={`Close preview for ${reel.clientName}`}
                            onClick={() => togglePreview(reel.id)}
                          >
                            Close
                          </button>
                        </>
                      ) : (
                        <>
                          <img
                            src={reel.posterSrc}
                            alt={`${reel.clientName} poster`}
                            loading="lazy"
                          />
                          <button
                            type="button"
                            className="adm-preview-btn"
                            aria-label={`Play preview for ${reel.clientName}`}
                            onClick={() => togglePreview(reel.id)}
                          >
                            Play Preview
                          </button>
                        </>
                      )}
                    </div>
                    <div className="adm-card-fields">
                      <label className="adm-field">
                        <span>Venue / Client Name</span>
                        <input
                          type="text"
                          value={reel.clientName}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              liveSets: prev.liveSets.map((r) =>
                                r.id === reel.id
                                  ? { ...r, clientName: val }
                                  : r,
                              ),
                            }));
                          }}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Details</span>
                        <textarea
                          rows={2}
                          value={reel.details}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              liveSets: prev.liveSets.map((r) =>
                                r.id === reel.id ? { ...r, details: val } : r,
                              ),
                            }));
                          }}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Video URL</span>
                        <input
                          type="text"
                          value={reel.videoSrc}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              liveSets: prev.liveSets.map((r) =>
                                r.id === reel.id ? { ...r, videoSrc: val } : r,
                              ),
                            }));
                          }}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Cover Poster URL</span>
                        <input
                          type="text"
                          value={reel.posterSrc}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateDraft((prev) => ({
                              ...prev,
                              liveSets: prev.liveSets.map((r) =>
                                r.id === reel.id ? { ...r, posterSrc: val } : r,
                              ),
                            }));
                          }}
                        />
                      </label>
                    </div>
                    <div className="adm-card-actions">
                      <div className="adm-card-actions-group">
                        <label className="adm-upload-btn adm-upload-btn--sm">
                          <span>New Video</span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void runUpload(
                                  file,
                                  'video',
                                  'reels',
                                  (url) => {
                                    updateDraft((prev) => ({
                                      ...prev,
                                      liveSets: prev.liveSets.map((r) =>
                                        r.id === reel.id
                                          ? { ...r, videoSrc: url }
                                          : r,
                                      ),
                                    }));
                                  },
                                );
                              }
                              e.currentTarget.value = '';
                            }}
                          />
                        </label>
                        <label className="adm-upload-btn adm-upload-btn--sm">
                          <span>New Poster</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                void runUpload(
                                  file,
                                  'image',
                                  'reels-posters',
                                  (url) => {
                                    updateDraft((prev) => ({
                                      ...prev,
                                      liveSets: prev.liveSets.map((r) =>
                                        r.id === reel.id
                                          ? { ...r, posterSrc: url }
                                          : r,
                                      ),
                                    }));
                                  },
                                );
                              }
                              e.currentTarget.value = '';
                            }}
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        className="adm-btn adm-btn--danger adm-btn--sm"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            liveSets: prev.liveSets.filter(
                              (r) => r.id !== reel.id,
                            ),
                          }))
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 3: HERO & ABOUT PORTRAITS */}
        {activeTab === 'portraits' && (
          <section
            className="adm-section"
            aria-label="Manage Hero and About Portraits"
          >
            <div className="adm-cards-grid">
              <article className="adm-card">
                <div className="adm-thumb-wrap adm-thumb-wrap--light">
                  <img
                    src={draft.hero.modelSrc}
                    alt={draft.hero.modelAlt}
                    loading="lazy"
                  />
                </div>
                <div className="adm-card-fields">
                  <h2 className="adm-card-heading">Hero Portrait Cutout</h2>
                  <label className="adm-field">
                    <span>Image URL</span>
                    <input
                      type="text"
                      value={draft.hero.modelSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, modelSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Alt Description</span>
                    <input
                      type="text"
                      value={draft.hero.modelAlt}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, modelAlt: val },
                        }));
                      }}
                    />
                  </label>
                </div>
                <div className="adm-card-actions">
                  <label className="adm-upload-btn adm-upload-btn--sm">
                    <span>Upload New Portrait</span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void runUpload(file, 'image', 'hero', (url) => {
                            updateDraft((prev) => ({
                              ...prev,
                              hero: { ...prev.hero, modelSrc: url },
                            }));
                          });
                        }
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                </div>
              </article>

              <article className="adm-card">
                <div className="adm-thumb-wrap">
                  <img
                    src={draft.about.portraitSrc}
                    alt={draft.about.portraitAlt}
                    loading="lazy"
                  />
                </div>
                <div className="adm-card-fields">
                  <h2 className="adm-card-heading">About Me Card Photo</h2>
                  <label className="adm-field">
                    <span>Image URL</span>
                    <input
                      type="text"
                      value={draft.about.portraitSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, portraitSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Alt Description</span>
                    <input
                      type="text"
                      value={draft.about.portraitAlt}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, portraitAlt: val },
                        }));
                      }}
                    />
                  </label>
                </div>
                <div className="adm-card-actions">
                  <label className="adm-upload-btn adm-upload-btn--sm">
                    <span>Upload New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void runUpload(file, 'image', 'about', (url) => {
                            updateDraft((prev) => ({
                              ...prev,
                              about: { ...prev.about, portraitSrc: url },
                            }));
                          });
                        }
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                </div>
              </article>

              <article className="adm-card">
                <div className="adm-thumb-wrap">
                  <img
                    src={draft.about.boothSrc}
                    alt={draft.about.boothAlt}
                    loading="lazy"
                  />
                </div>
                <div className="adm-card-fields">
                  <h2 className="adm-card-heading">Hershe Music Card Photo</h2>
                  <label className="adm-field">
                    <span>Image URL</span>
                    <input
                      type="text"
                      value={draft.about.boothSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, boothSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Alt Description</span>
                    <input
                      type="text"
                      value={draft.about.boothAlt}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          about: { ...prev.about, boothAlt: val },
                        }));
                      }}
                    />
                  </label>
                </div>
                <div className="adm-card-actions">
                  <label className="adm-upload-btn adm-upload-btn--sm">
                    <span>Upload New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void runUpload(file, 'image', 'about', (url) => {
                            updateDraft((prev) => ({
                              ...prev,
                              about: { ...prev.about, boothSrc: url },
                            }));
                          });
                        }
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                </div>
              </article>
            </div>
          </section>
        )}

        {/* TAB 4: WORK INCLUDES & DJ MIXES */}
        {activeTab === 'work' && (
          <section className="adm-section" aria-label="Manage Work and Mixes">
            <form className="adm-panel" onSubmit={handleAddWorkItem}>
              <div className="adm-panel-head">
                <h2 className="adm-panel-title">Add Work Card</h2>
                <p className="adm-panel-hint">
                  Appears in the &ldquo;My Work Includes&rdquo; showcase.
                </p>
              </div>
              <div className="adm-form-grid adm-form-grid--asymmetric">
                <label className="adm-field">
                  <span>Title</span>
                  <input
                    type="text"
                    value={newWorkTitle}
                    onChange={(e) => setNewWorkTitle(e.target.value)}
                    placeholder="e.g. BRAND LAUNCHES"
                  />
                </label>
                <label className="adm-field">
                  <span>Description</span>
                  <input
                    type="text"
                    value={newWorkDesc}
                    onChange={(e) => setNewWorkDesc(e.target.value)}
                    placeholder="Describe this service category..."
                  />
                </label>
                <div className="adm-field adm-field--full">
                  <span className="adm-field-label">Image URL or Upload</span>
                  <div className="adm-url-upload-row">
                    <input
                      type="text"
                      aria-label="Work card image URL"
                      value={newWorkImageUrl}
                      onChange={(e) => setNewWorkImageUrl(e.target.value)}
                      placeholder="https://... or upload image file"
                    />
                    <label className="adm-upload-btn">
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(
                              file,
                              'image',
                              'work',
                              setNewWorkImageUrl,
                            );
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
              <div className="adm-form-footer">
                <span className="adm-panel-hint">
                  Titles are automatically formatted in uppercase.
                </span>
                <button type="submit" className="adm-btn adm-btn--primary">
                  + Add Work Card
                </button>
              </div>
            </form>

            <h2 className="adm-subheading">My Work Includes Cards</h2>
            <div className="adm-cards-grid">
              {draft.workItems.map((work) => (
                <article key={work.id} className="adm-card">
                  <div className="adm-thumb-wrap">
                    <img
                      src={work.imageSrc}
                      alt={work.imageAlt}
                      loading="lazy"
                    />
                  </div>
                  <div className="adm-card-fields">
                    <label className="adm-field">
                      <span>Title</span>
                      <input
                        type="text"
                        value={work.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => ({
                            ...prev,
                            workItems: prev.workItems.map((w) =>
                              w.id === work.id ? { ...w, title: val } : w,
                            ),
                          }));
                        }}
                      />
                    </label>
                    <label className="adm-field">
                      <span>Description</span>
                      <textarea
                        rows={2}
                        value={work.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => ({
                            ...prev,
                            workItems: prev.workItems.map((w) =>
                              w.id === work.id ? { ...w, description: val } : w,
                            ),
                          }));
                        }}
                      />
                    </label>
                    <label className="adm-field">
                      <span>Image URL</span>
                      <input
                        type="text"
                        value={work.imageSrc}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => ({
                            ...prev,
                            workItems: prev.workItems.map((w) =>
                              w.id === work.id ? { ...w, imageSrc: val } : w,
                            ),
                          }));
                        }}
                      />
                    </label>
                  </div>
                  <div className="adm-card-actions">
                    <div className="adm-card-actions-group">
                      <label className="adm-upload-btn adm-upload-btn--sm">
                        <span>Replace Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              void runUpload(file, 'image', 'work', (url) => {
                                updateDraft((prev) => ({
                                  ...prev,
                                  workItems: prev.workItems.map((w) =>
                                    w.id === work.id
                                      ? { ...w, imageSrc: url }
                                      : w,
                                  ),
                                }));
                              });
                            }
                            e.currentTarget.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger adm-btn--sm"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          workItems: prev.workItems.filter(
                            (w) => w.id !== work.id,
                          ),
                        }))
                      }
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <h2 className="adm-subheading">DJ Mixes Cover Art</h2>
            <div className="adm-cards-grid">
              {draft.mixes.map((mix) => (
                <article key={mix.id} className="adm-card">
                  <div className="adm-thumb-wrap">
                    <img
                      src={mix.coverSrc}
                      alt={mix.headline}
                      loading="lazy"
                    />
                  </div>
                  <div className="adm-card-fields">
                    <label className="adm-field">
                      <span>Mix Headline</span>
                      <input
                        type="text"
                        value={mix.headline}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => ({
                            ...prev,
                            mixes: prev.mixes.map((m) =>
                              m.id === mix.id ? { ...m, headline: val } : m,
                            ),
                          }));
                        }}
                      />
                    </label>
                    <label className="adm-field">
                      <span>Cover Artwork URL</span>
                      <input
                        type="text"
                        value={mix.coverSrc}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateDraft((prev) => ({
                            ...prev,
                            mixes: prev.mixes.map((m) =>
                              m.id === mix.id ? { ...m, coverSrc: val } : m,
                            ),
                          }));
                        }}
                      />
                    </label>
                  </div>
                  <div className="adm-card-actions">
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <span>Upload Cover Art</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(file, 'image', 'mixes', (url) => {
                              updateDraft((prev) => ({
                                ...prev,
                                mixes: prev.mixes.map((m) =>
                                  m.id === mix.id
                                    ? { ...m, coverSrc: url }
                                    : m,
                                ),
                              }));
                            });
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: YOUTUBE & BOOKING HERO */}
        {activeTab === 'video' && (
          <section
            className="adm-section"
            aria-label="Manage YouTube and Booking Videos"
          >
            <div className="adm-cards-grid">
              <article className="adm-card">
                <div className="adm-thumb-wrap adm-thumb-wrap--video">
                  {previewVideos['__youtube__'] ? (
                    <>
                      <video
                        src={draft.youtube.clipVideoSrc}
                        poster={draft.youtube.posterSrc}
                        controls
                        autoPlay
                        playsInline
                      />
                      <button
                        type="button"
                        className="adm-preview-btn adm-preview-btn--top"
                        aria-label="Close Live in Hong Kong video preview"
                        onClick={() => togglePreview('__youtube__')}
                      >
                        Close
                      </button>
                    </>
                  ) : (
                    <>
                      <img
                        src={draft.youtube.posterSrc}
                        alt="Live in Hong Kong clip poster"
                        loading="lazy"
                      />
                      <button
                        type="button"
                        className="adm-preview-btn"
                        aria-label="Play Live in Hong Kong clip preview"
                        onClick={() => togglePreview('__youtube__')}
                      >
                        Play Preview
                      </button>
                    </>
                  )}
                </div>
                <div className="adm-card-fields">
                  <h2 className="adm-card-heading">Live in Hong Kong Clip</h2>
                  <label className="adm-field">
                    <span>Looping Clip Video URL</span>
                    <input
                      type="text"
                      value={draft.youtube.clipVideoSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          youtube: { ...prev.youtube, clipVideoSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Poster Thumbnail URL</span>
                    <input
                      type="text"
                      value={draft.youtube.posterSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          youtube: { ...prev.youtube, posterSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>YouTube Channel / Watch URL</span>
                    <input
                      type="text"
                      value={draft.youtube.liveVideoUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          youtube: { ...prev.youtube, liveVideoUrl: val },
                        }));
                      }}
                    />
                  </label>
                </div>
                <div className="adm-card-actions">
                  <div className="adm-card-actions-group">
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <span>Upload Clip Video</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(file, 'video', 'youtube', (url) => {
                              updateDraft((prev) => ({
                                ...prev,
                                youtube: { ...prev.youtube, clipVideoSrc: url },
                              }));
                            });
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <span>Upload Poster</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(file, 'image', 'youtube', (url) => {
                              updateDraft((prev) => ({
                                ...prev,
                                youtube: { ...prev.youtube, posterSrc: url },
                              }));
                            });
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </article>

              <article className="adm-card">
                <div className="adm-thumb-wrap adm-thumb-wrap--video">
                  {previewVideos['__booking__'] ? (
                    <>
                      <video
                        src={draft.booking.heroVideoSrc}
                        poster={draft.booking.heroPosterSrc || undefined}
                        controls
                        autoPlay
                        playsInline
                      />
                      <button
                        type="button"
                        className="adm-preview-btn adm-preview-btn--top"
                        aria-label="Close Booking Hero video preview"
                        onClick={() => togglePreview('__booking__')}
                      >
                        Close
                      </button>
                    </>
                  ) : (
                    <>
                      {draft.booking.heroPosterSrc ? (
                        <img
                          src={draft.booking.heroPosterSrc}
                          alt="Booking page hero video poster"
                          loading="lazy"
                        />
                      ) : (
                        <video
                          src={draft.booking.heroVideoSrc}
                          muted
                          playsInline
                          preload="metadata"
                          aria-label="Booking page hero video preview"
                        />
                      )}
                      <button
                        type="button"
                        className="adm-preview-btn"
                        aria-label="Play Booking Hero video preview"
                        onClick={() => togglePreview('__booking__')}
                      >
                        Play Preview
                      </button>
                    </>
                  )}
                </div>
                <div className="adm-card-fields">
                  <h2 className="adm-card-heading">Booking Page Hero Video</h2>
                  <label className="adm-field">
                    <span>Hero Looping Video URL</span>
                    <input
                      type="text"
                      value={draft.booking.heroVideoSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          booking: { ...prev.booking, heroVideoSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Hero Poster URL</span>
                    <input
                      type="text"
                      value={draft.booking.heroPosterSrc}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          booking: { ...prev.booking, heroPosterSrc: val },
                        }));
                      }}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Booking Live Video YouTube ID</span>
                    <input
                      type="text"
                      value={draft.booking.youtubeVideoId}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateDraft((prev) => ({
                          ...prev,
                          booking: { ...prev.booking, youtubeVideoId: val },
                        }));
                      }}
                    />
                  </label>
                </div>
                <div className="adm-card-actions">
                  <div className="adm-card-actions-group">
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <span>Upload Hero Video</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(file, 'video', 'booking', (url) => {
                              updateDraft((prev) => ({
                                ...prev,
                                booking: { ...prev.booking, heroVideoSrc: url },
                              }));
                            });
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <span>Upload Poster</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void runUpload(file, 'image', 'booking', (url) => {
                              updateDraft((prev) => ({
                                ...prev,
                                booking: { ...prev.booking, heroPosterSrc: url },
                              }));
                            });
                          }
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </article>
            </div>
          </section>
        )}

        <footer className="adm-footer">
          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            onClick={handleResetDefaults}
            disabled={isSaving}
          >
            Reset All Media to Defaults
          </button>
          <span className="adm-footer-note">
            Remember to click &ldquo;Save &amp; Publish&rdquo; after adding,
            replacing, or deleting media.
          </span>
        </footer>
      </div>
    </main>
  );
}
