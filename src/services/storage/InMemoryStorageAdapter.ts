import type { StorageAdapter } from "./StorageAdapter";

/**
 * Deterministic in-memory adapter useful for unit tests and SSR defaults.
 */
export class InMemoryStorageAdapter implements StorageAdapter {
  private store = new Map<string, string>();

  async get<T>(key: string): Promise<T | null> {
    const raw = this.store.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    this.store.set(key, JSON.stringify(value));
  }

  async remove(key: string): Promise<void> {
    this.store.delete(key);
  }
}
