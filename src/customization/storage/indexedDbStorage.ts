/**
 * IndexedDB storage layer for large character images and blobs.
 * 100% client-side persistence with fallback.
 */

const DB_NAME = 'FriendsFighterDB';
const DB_VERSION = 1;
const STORE_NAME = 'fighter_images';

export class IndexedDbStorage {
  private static dbPromise: Promise<IDBDatabase | null> | null = null;

  private static getDB(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        resolve(null);
        return;
      }

      try {
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };

        request.onsuccess = (event) => {
          resolve((event.target as IDBOpenDBRequest).result);
        };

        request.onerror = () => {
          resolve(null);
        };
      } catch {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  public static async setItem<T>(id: string, value: T): Promise<boolean> {
    const db = await this.getDB();
    if (!db) {
      // Fallback to localStorage if small or memory
      try {
        localStorage.setItem(`ff_img_${id}`, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const req = store.put({ id, data: value, updatedAt: Date.now() });

        req.onsuccess = () => resolve(true);
        req.onerror = () => {
          // Attempt fallback
          try {
            localStorage.setItem(`ff_img_${id}`, JSON.stringify(value));
            resolve(true);
          } catch {
            resolve(false);
          }
        };
      } catch {
        resolve(false);
      }
    });
  }

  public static async getItem<T>(id: string): Promise<T | null> {
    const db = await this.getDB();
    if (!db) {
      try {
        const raw = localStorage.getItem(`ff_img_${id}`);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const req = store.get(id);

        req.onsuccess = () => {
          if (req.result && req.result.data !== undefined) {
            resolve(req.result.data as T);
          } else {
            // Fallback check
            try {
              const raw = localStorage.getItem(`ff_img_${id}`);
              resolve(raw ? JSON.parse(raw) : null);
            } catch {
              resolve(null);
            }
          }
        };

        req.onerror = () => {
          try {
            const raw = localStorage.getItem(`ff_img_${id}`);
            resolve(raw ? JSON.parse(raw) : null);
          } catch {
            resolve(null);
          }
        };
      } catch {
        resolve(null);
      }
    });
  }

  public static async deleteItem(id: string): Promise<boolean> {
    try {
      localStorage.removeItem(`ff_img_${id}`);
    } catch {
      // ignore
    }

    const db = await this.getDB();
    if (!db) return true;

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const req = store.delete(id);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  public static async clearAll(): Promise<boolean> {
    try {
      localStorage.removeItem('ff_img_rami');
      localStorage.removeItem('ff_img_yassin');
      localStorage.removeItem('ff_img_p1');
      localStorage.removeItem('ff_img_p2');
    } catch {
      // ignore
    }

    const db = await this.getDB();
    if (!db) return true;

    return new Promise((resolve) => {
      try {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const req = store.clear();
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }
}
