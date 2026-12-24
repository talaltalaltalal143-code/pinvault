import type { Category, LicenseRecord, SavedItem, Settings } from './types';

const DB_NAME = 'pinvault';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDB(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('items')) {
          const items = db.createObjectStore('items', { keyPath: 'id' });
          items.createIndex('categoryId', 'categoryId');
          items.createIndex('createdAt', 'createdAt');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'k' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(store, mode);
        const req = fn(t.objectStore(store));
        req.onsuccess = () => resolve(req.result as T);
        req.onerror = () => reject(req.error);
      })
  );
}

// ---- Items ----

export async function listItems(): Promise<SavedItem[]> {
  const rows = await tx<SavedItem[]>('items', 'readonly', (s) => s.getAll());
  return (rows || []).sort((a, b) => b.createdAt - a.createdAt);
}

export async function putItem(item: SavedItem): Promise<void> {
  await tx('items', 'readwrite', (s) => s.put(item));
}

export async function deleteItem(id: string): Promise<void> {
  await tx('items', 'readwrite', (s) => s.delete(id));
}

export async function clearItems(): Promise<void> {
  await tx('items', 'readwrite', (s) => s.clear());
}

// ---- Meta (license, settings, categories) ----

export async function getMeta<T>(key: string): Promise<T | undefined> {
  const row = await tx<{ k: string; v: T } | undefined>('meta', 'readonly', (s) => s.get(key));
  return row?.v;
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
  await tx('meta', 'readwrite', (s) => s.put({ k: key, v: value }));
}

export async function deleteMeta(key: string): Promise<void> {
  await tx('meta', 'readwrite', (s) => s.delete(key));
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-food', nameEn: 'Restaurants & Cafes', nameAr: 'مطاعم ومقاهي', icon: '🍽️', color: '#f97316', custom: false, order: 0 },
  { id: 'cat-materials', nameEn: 'Building Materials & Maintenance', nameAr: 'مواد بناء وصيانة', icon: '🧱', color: '#eab308', custom: false, order: 1 },
  { id: 'cat-services', nameEn: 'Clinics & Services', nameAr: 'عيادات وخدمات', icon: '🏥', color: '#22c55e', custom: false, order: 2 },
  { id: 'cat-edu', nameEn: 'Education & Research', nameAr: 'تعليم وبحث', icon: '📚', color: '#0ea5e9', custom: false, order: 3 },
];

export async function getCategories(): Promise<Category[]> {
  const custom = (await getMeta<Category[]>('customCategories')) || [];
  const hidden = (await getMeta<string[]>('hiddenDefaultCategories')) || [];
  const activeDefaults = DEFAULT_CATEGORIES.filter((c) => !hidden.includes(c.id));
  return [...activeDefaults, ...custom].sort((a, b) => a.order - b.order);
}

export async function addCustomCategory(cat: Category): Promise<void> {
  const custom = (await getMeta<Category[]>('customCategories')) || [];
  custom.push(cat);
  await setMeta('customCategories', custom);
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const custom = (await getMeta<Category[]>('customCategories')) || [];
  const filteredCustom = custom.filter((c) => c.id !== categoryId);
  await setMeta('customCategories', filteredCustom);

  if (DEFAULT_CATEGORIES.some((c) => c.id === categoryId)) {
    const hidden = (await getMeta<string[]>('hiddenDefaultCategories')) || [];
    if (!hidden.includes(categoryId)) {
      hidden.push(categoryId);
      await setMeta('hiddenDefaultCategories', hidden);
    }
  }

  const allItems = await listItems();
  for (const item of allItems) {
    if (item.categoryId === categoryId) {
      await deleteItem(item.id);
    }
  }
}

// PIN protection for default + custom categories alike.
export async function setCategoryPin(categoryId: string, pinHash: string | null): Promise<void> {
  const custom = (await getMeta<Category[]>('customCategories')) || [];
  const idx = custom.findIndex((c) => c.id === categoryId);
  if (idx >= 0) {
    if (pinHash) custom[idx].pinHash = pinHash;
    else delete custom[idx].pinHash;
    await setMeta('customCategories', custom);
    return;
  }
  const overrides = (await getMeta<Record<string, string | null>>('categoryPinOverrides')) || {};
  if (pinHash) overrides[categoryId] = pinHash;
  else delete overrides[categoryId];
  await setMeta('categoryPinOverrides', overrides);
}

export async function getCategoryPinOverrides(): Promise<Record<string, string>> {
  const o = (await getMeta<Record<string, string>>('categoryPinOverrides')) || {};
  return o;
}

export async function getSettings(): Promise<Settings> {
  return (
    (await getMeta<Settings>('settings')) || {
      eulaAccepted: false,
      lang: detectLang(),
      clipboardAsked: false,
    }
  );
}

export async function saveSettings(s: Settings): Promise<void> {
  await setMeta('settings', s);
}

export async function getLicense(): Promise<LicenseRecord | undefined> {
  return getMeta<LicenseRecord>('license');
}

export async function setLicense(rec: LicenseRecord): Promise<void> {
  await setMeta('license', rec);
}

export async function removeLicense(): Promise<void> {
  await deleteMeta('license');
}

function detectLang(): 'en' | 'ar' {
  return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
}

// ---- Backup ----

export interface BackupPayload {
  app: 'keeptavo' | 'pinvault';
  version: 1;
  exportedAt: number;
  items: SavedItem[];
  customCategories: Category[];
  hiddenDefaultCategories?: string[];
  settings: Settings;
}

export async function exportBackup(): Promise<BackupPayload> {
  const [items, customCategories, hiddenDefaultCategories, settings] = await Promise.all([
    listItems(),
    getMeta<Category[]>('customCategories').then((c) => c || []),
    getMeta<string[]>('hiddenDefaultCategories').then((h) => h || []),
    getSettings(),
  ]);
  return { app: 'keeptavo', version: 1, exportedAt: Date.now(), items, customCategories, hiddenDefaultCategories, settings };
}

export async function importBackup(payload: BackupPayload): Promise<void> {
  if ((payload.app !== 'keeptavo' && payload.app !== 'pinvault') || !Array.isArray(payload.items)) {
    throw new Error('invalid backup');
  }
  await clearItems();
  for (const item of payload.items) {
    await putItem(item);
  }
  if (Array.isArray(payload.customCategories)) {
    await setMeta('customCategories', payload.customCategories);
  }
  if (Array.isArray(payload.hiddenDefaultCategories)) {
    await setMeta('hiddenDefaultCategories', payload.hiddenDefaultCategories);
  }
  if (payload.settings) {
    await saveSettings({ ...payload.settings, eulaAccepted: true });
  }
}

// ---- Storage estimate / quota handling ----

export async function storageHealth(): Promise<{ usage: number; quota: number; pct: number }> {
  if (navigator.storage?.estimate) {
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    return { usage, quota, pct: quota > 0 ? (usage / quota) * 100 : 0 };
  }
  return { usage: 0, quota: 0, pct: 0 };
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (navigator.storage?.persist) {
    try {
      return await navigator.storage.persist();
    } catch {
      return false;
    }
  }
  return false;
}
