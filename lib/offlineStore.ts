const RESOURCES_KEY = 'crd-offline-resources';

function readJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded or private mode */
  }
}

export function saveOfflineResources(rows: unknown[]): void {
  writeJson(RESOURCES_KEY, rows);
}

export function loadOfflineResources(): unknown[] | null {
  return readJson<unknown[]>(RESOURCES_KEY);
}
