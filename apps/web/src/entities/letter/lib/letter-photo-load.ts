const LOAD_LIMIT_MS = 15_000;

async function loadPhoto(url: string) {
  try {
    const response = await fetch(url, {
      mode: 'cors',
      cache: 'no-store',
      signal: AbortSignal.timeout(LOAD_LIMIT_MS),
    });
    return response.ok ? await createImageBitmap(await response.blob()) : null;
  } catch {
    return null;
  }
}

export async function loadLetterPhotos(urls: string[]) {
  const loaded = await Promise.all(urls.map(loadPhoto));
  return loaded.filter((photo) => photo !== null);
}
