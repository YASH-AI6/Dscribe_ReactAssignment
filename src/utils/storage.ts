// localStorage can be missing (private mode, disabled cookies), full, or hold garbage.
// These helpers swallow all of that so the app keeps working without persistence.

function getStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    // Some browsers throw just for touching localStorage when it is blocked.
    return null;
  }
}

/** Parsed JSON, or null when the key is missing, unreadable or not valid JSON. */
export function readJSON(key: string): unknown {
  try {
    const raw = getStorage()?.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

/** Returns false instead of throwing when storage is full or unavailable. */
export function writeJSON(key: string, value: unknown): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readString(key: string): string | null {
  try {
    return getStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string): boolean {
  try {
    const storage = getStorage();
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
