/**
 * The Settings GIF lives in IndexedDB, not Redux: redux-persist writes the
 * whole store to localStorage, and a 5 MiB GIF (base64) would blow the quota.
 * Only the tiny metadata is kept in `connectSlice`.
 */

const DB_NAME = "anthology-settings";
const DB_VERSION = 1;
const STORE_NAME = "files";
const QR_GIF_KEY = "qrGif";

interface StoredQrGifRecord {
  data: ArrayBuffer;
  type: string;
  name: string;
  size: number;
  updatedAt: number;
}

export interface StoredQrGif {
  blob: Blob;
  name: string;
  size: number;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

const openDb = (): Promise<IDBDatabase> => {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available"));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error("IndexedDB open failed"));
    };
  });

  return dbPromise;
};

const requestToPromise = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed"));
  });

const withStore = async <T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> => {
  const db = await openDb();
  const transaction = db.transaction(STORE_NAME, mode);
  return requestToPromise(run(transaction.objectStore(STORE_NAME)));
};

export const getQrGif = async (): Promise<StoredQrGif | null> => {
  const record = await withStore<StoredQrGifRecord | undefined>(
    "readonly",
    (store) => store.get(QR_GIF_KEY)
  );

  if (!record) return null;

  return {
    blob: new Blob([record.data], { type: record.type || "image/gif" }),
    name: record.name,
    size: record.size,
    updatedAt: record.updatedAt,
  };
};

export const putQrGif = async (
  file: Blob,
  name: string,
  updatedAt = Date.now()
): Promise<void> => {
  const data = await file.arrayBuffer();

  await withStore<IDBValidKey>("readwrite", (store) =>
    store.put(
      {
        data,
        type: file.type || "image/gif",
        name,
        size: file.size,
        updatedAt,
      },
      QR_GIF_KEY
    )
  );
};

export const deleteQrGif = async (): Promise<void> => {
  await withStore<undefined>("readwrite", (store) =>
    store.delete(QR_GIF_KEY)
  );
};
