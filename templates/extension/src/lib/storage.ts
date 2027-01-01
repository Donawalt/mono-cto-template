const COUNT_KEY = 'myapp:count';

interface StorageArea {
  get(keys: string | string[] | null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
}

let memory: StorageArea | null = null;

function memoryArea(): StorageArea {
  if (memory) return memory;
  const map = new Map<string, unknown>();
  memory = {
    async get(keys: string | string[] | null) {
      const list = keys === null ? [...map.keys()] : Array.isArray(keys) ? keys : [keys];
      const out: Record<string, unknown> = {};
      for (const key of list) {
        if (map.has(key)) out[key] = map.get(key);
      }
      return out;
    },
    async set(items: Record<string, unknown>) {
      for (const [key, value] of Object.entries(items)) map.set(key, value);
    },
  };
  return memory;
}

function area(): StorageArea {
  if (typeof chrome !== 'undefined' && chrome.storage?.local) return chrome.storage.local;
  return memoryArea();
}

export async function getCount(): Promise<number> {
  const result = await area().get(COUNT_KEY);
  const value = result[COUNT_KEY];
  return typeof value === 'number' ? value : 0;
}

export async function incrementCount(): Promise<number> {
  const next = (await getCount()) + 1;
  await area().set({ [COUNT_KEY]: next });
  return next;
}
