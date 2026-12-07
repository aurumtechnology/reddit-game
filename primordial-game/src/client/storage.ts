/** Small settings storage. Falls back to memory when localStorage is blocked (some embedded webviews do that). */
const memory = new Map<string, string>();

export function getItem(key: string): string | null {
  try {
    const value = window.localStorage.getItem(key);
    if (value !== null) return value;
  } catch {
    // ignore: use memory
  }
  return memory.get(key) ?? null;
}

export function setItem(key: string, value: string): void {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore: memory keeps it for this visit
  }
}
