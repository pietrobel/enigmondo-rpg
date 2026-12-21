const availableSprites = new Set<string>();
const preloadedImages = new Map<string, HTMLImageElement>();
const pendingImagePromises = new Map<string, Promise<HTMLImageElement | null>>();
let manifestStatus: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
let manifestPromise: Promise<Set<string>> | null = null;

export function normalizeSpritePath(spritePath: string): string {
  return spritePath.replace(/^\/+/, '');
}

function getSpriteFilename(spritePath: string): string {
  const normalized = normalizeSpritePath(spritePath);
  return normalized.split('/').pop() || '';
}

export function isSpriteManifestSettled(): boolean {
  return manifestStatus === 'ready' || manifestStatus === 'failed';
}

export function hasAvailableSprite(spritePath?: string): boolean {
  if (!spritePath) return false;
  const normalized = normalizeSpritePath(spritePath);
  const filename = getSpriteFilename(normalized);
  return availableSprites.has(filename) || availableSprites.has(normalized);
}

export function getAvailableSpritesSet(): Set<string> {
  return availableSprites;
}

export function getPreloadedSpriteImage(spritePath?: string): HTMLImageElement | null {
  if (!spritePath) return null;
  const normalized = normalizeSpritePath(spritePath);
  const filename = getSpriteFilename(normalized);
  const img =
    preloadedImages.get(normalized) ??
    preloadedImages.get(`assets/sprites/${filename}`) ??
    null;
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}

export function preloadSpriteImage(spritePath: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') {
    return Promise.resolve(null);
  }
  const normalized = normalizeSpritePath(spritePath);
  const existingReady = getPreloadedSpriteImage(normalized);
  if (existingReady) {
    return Promise.resolve(existingReady);
  }
  const existingPending = pendingImagePromises.get(normalized);
  if (existingPending) {
    return existingPending;
  }

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let finished = false;
    const finish = (result: HTMLImageElement | null) => {
      if (finished) return;
      finished = true;
      pendingImagePromises.delete(normalized);
      if (result && result.naturalWidth > 0) {
        preloadedImages.set(normalized, result);
        resolve(result);
      } else {
        resolve(null);
      }
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => finish(img))
          .catch(() => finish(img));
      } else {
        finish(img);
      }
    };
    img.onerror = () => finish(null);
    img.src = `/${normalized}`;

    if (img.complete && img.naturalWidth > 0) {
      finish(img);
    }
  });

  pendingImagePromises.set(normalized, promise);
  return promise;
}

export function ensureSpriteManifestLoaded(): Promise<Set<string>> {
  if (typeof fetch !== 'function') {
    manifestStatus = 'failed';
    return Promise.resolve(availableSprites);
  }
  if (manifestPromise) {
    return manifestPromise;
  }
  manifestStatus = 'loading';
  manifestPromise = fetch('/assets/sprites/manifest.json')
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { available?: string[] } | null) => {
      if (data && Array.isArray(data.available)) {
        for (const name of data.available) {
          availableSprites.add(name);
          if (name.endsWith('.png')) {
            const path = name.includes('/')
              ? normalizeSpritePath(name)
              : `assets/sprites/${name}`;
            void preloadSpriteImage(path);
          }
        }
      }
      manifestStatus = 'ready';
      return availableSprites;
    })
    .catch(() => {
      manifestStatus = 'failed';
      return availableSprites;
    });
  return manifestPromise;
}
