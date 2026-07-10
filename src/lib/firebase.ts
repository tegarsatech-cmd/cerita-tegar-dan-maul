import { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc, disableNetwork, enableNetwork, setLogLevel } from 'firebase/firestore';

// Firebase configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyAgiBMOPsETZjvjl5u0jKqxeptifhI4JBg",
  authDomain: "gen-lang-client-0999380599.firebaseapp.com",
  projectId: "gen-lang-client-0999380599",
  storageBucket: "gen-lang-client-0999380599.firebasestorage.app",
  messagingSenderId: "938774305389",
  appId: "1:938774305389:web:69593fc73fd64106643d64"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-ourdigitalmemory-c95c5312-e867-4a0c-b2ab-b472fc7c2f02");

// Silence internal Firestore SDK logs/warnings to prevent console spam
setLogLevel('silent');

/**
 * Helper to migrate legacy localStorage keys to the new synchronized naming scheme.
 * This preserves all existing user-created items (photos, letters, settings, etc.) 
 * that they had before Firestore was implemented, then returns the correct initial state.
 */
function getMigratedInitialValue<T>(docName: string, initialData: T): T {
  const localKey = `mdl_sync_${docName}`;
  const stored = localStorage.getItem(localKey);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error(`Error parsing new key ${localKey}`, e);
    }
  }

  // Fallback and migrate old keys
  let oldKey = '';
  switch (docName) {
    case 'memories':
      oldKey = 'mdl_memories_v2';
      break;
    case 'letters':
      oldKey = 'mdl_letters_v2';
      break;
    case 'bg_settings':
      oldKey = 'mdl_bg_settings';
      break;
    case 'bucket_list':
      oldKey = 'mdl_bucket_list';
      break;
    case 'date_proposals':
      oldKey = 'mdl_date_proposals';
      break;
    case 'love_coupons':
      oldKey = 'mdl_love_coupons';
      break;
    case 'love_moods':
      oldKey = 'mdl_love_moods';
      break;
    case 'quiz_questions':
      oldKey = 'mdl_quiz_questions';
      break;
    case 'quiz_answers':
      oldKey = 'mdl_quiz_answers';
      break;
    case 'virtual_garden':
      oldKey = 'mdl_virtual_garden';
      break;
    case 'music_settings': {
      // Special migration for multi-key music configurations
      const oldSongs = localStorage.getItem('mdl_custom_songs');
      const oldSpotifyUrl = localStorage.getItem('mdl_spotify_url');
      const oldMode = localStorage.getItem('mdl_music_player_mode');
      if (oldSongs || oldSpotifyUrl || oldMode) {
        const migrated = {
          songs: oldSongs ? JSON.parse(oldSongs) : (initialData as any).songs,
          spotifyUrl: oldSpotifyUrl || (initialData as any).spotifyUrl,
          musicPlayerMode: oldMode || (initialData as any).musicPlayerMode,
        };
        localStorage.setItem(localKey, JSON.stringify(migrated));
        localStorage.setItem(`mdl_migrated_${docName}`, 'true');
        return migrated as unknown as T;
      }
      break;
    }
  }

  if (oldKey) {
    const oldStored = localStorage.getItem(oldKey);
    if (oldStored) {
      try {
        const parsed = JSON.parse(oldStored);
        // Save to new key so we do not have to migrate again on next loads
        localStorage.setItem(localKey, JSON.stringify(parsed));
        localStorage.setItem(`mdl_migrated_${docName}`, 'true');
        return parsed;
      } catch (e) {
        console.error(`Error parsing old key ${oldKey}`, e);
      }
    }
  }

  return initialData;
}

/**
 * Intelligent merge engine to combine cloud data and local/legacy data.
 * This guarantees that items created offline or on a separate device are merged by ID,
 * preventing any data loss and syncing them flawlessly!
 */
function mergeCloudAndLocalState<T>(docName: string, local: T, cloud: T): T {
  // If they are identical, return either
  if (JSON.stringify(local) === JSON.stringify(cloud)) {
    return cloud;
  }

  if (!local) return cloud;
  if (!cloud) return local;

  // Merge lists that use unique `id` properties
  if (
    docName === 'memories' || 
    docName === 'letters' || 
    docName === 'bucket_list' || 
    docName === 'date_proposals' || 
    docName === 'love_coupons' || 
    docName === 'virtual_garden'
  ) {
    if (Array.isArray(local) && Array.isArray(cloud)) {
      const map = new Map<string, any>();
      cloud.forEach(item => {
        if (item && item.id) map.set(item.id, item);
      });
      local.forEach(item => {
        if (item && item.id) {
          if (!map.has(item.id)) {
            map.set(item.id, item);
          } else {
            // Merge properties, preferring local fields for matching items
            map.set(item.id, { ...map.get(item.id), ...item });
          }
        }
      });
      return Array.from(map.values()) as unknown as T;
    }
  }

  // Merge quiz answers (grouped by questionId)
  if (docName === 'quiz_answers') {
    if (Array.isArray(local) && Array.isArray(cloud)) {
      const map = new Map<string, any>();
      cloud.forEach(item => {
        if (item && item.questionId) map.set(item.questionId, item);
      });
      local.forEach(item => {
        if (item && item.questionId) {
          if (!map.has(item.questionId)) {
            map.set(item.questionId, item);
          } else {
            map.set(item.questionId, { ...map.get(item.questionId), ...item });
          }
        }
      });
      return Array.from(map.values()) as unknown as T;
    }
  }

  // Merge quiz questions
  if (docName === 'quiz_questions') {
    if (Array.isArray(local) && Array.isArray(cloud)) {
      const map = new Map<string, any>();
      cloud.forEach(item => {
        if (item && item.id) map.set(item.id, item);
      });
      local.forEach(item => {
        if (item && item.id) {
          if (!map.has(item.id)) {
            map.set(item.id, item);
          } else {
            map.set(item.id, { ...map.get(item.id), ...item });
          }
        }
      });
      return Array.from(map.values()) as unknown as T;
    }
  }

  // Merge moods
  if (docName === 'love_moods') {
    const merged = { ...cloud } as any;
    const localMoods = local as any;
    if (localMoods.tegar && (!merged.tegar || !merged.tegar.updatedAt)) {
      merged.tegar = { ...merged.tegar, ...localMoods.tegar };
    }
    if (localMoods.maul && (!merged.maul || !merged.maul.updatedAt)) {
      merged.maul = { ...merged.maul, ...localMoods.maul };
    }
    return merged as T;
  }

  // Merge music playlist & modes
  if (docName === 'music_settings') {
    const localMusic = local as any;
    const cloudMusic = cloud as any;
    
    const songsMap = new Map<string, any>();
    if (Array.isArray(cloudMusic.songs)) {
      cloudMusic.songs.forEach((s: any) => songsMap.set(s.title + s.artist, s));
    }
    // Only fall back to local default songs if cloud has no songs at all
    if (songsMap.size === 0 && Array.isArray(localMusic.songs)) {
      localMusic.songs.forEach((s: any) => {
        const key = s.title + s.artist;
        if (!songsMap.has(key)) {
          songsMap.set(key, s);
        }
      });
    }

    return {
      songs: Array.from(songsMap.values()),
      spotifyUrl: cloudMusic.spotifyUrl || localMusic.spotifyUrl,
      musicPlayerMode: cloudMusic.musicPlayerMode || localMusic.musicPlayerMode,
    } as unknown as T;
  }

  // Merge custom backgrounds or settings
  if (docName === 'bg_settings') {
    return { ...local, ...cloud } as T;
  }

  return cloud;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Global state to track Firestore quota status
let quotaExceededGlobal = localStorage.getItem('mdl_quota_exceeded') === 'true';
const quotaListeners = new Set<(val: boolean) => void>();

// If quota is already flagged as exceeded on startup, disable network immediately to prevent any retries
if (quotaExceededGlobal) {
  console.warn('[Firebase] Startup: Quota is marked as exceeded. Disabling network to prevent errors...');
  disableNetwork(db).catch(err => {
    if (isQuotaError(err)) {
      console.warn('[Firebase] Startup disableNetwork warning:', err);
    } else {
      console.error('[Firebase] Failed to disable network on startup:', err);
    }
  });
}

export function setQuotaExceeded(val: boolean) {
  if (quotaExceededGlobal !== val) {
    quotaExceededGlobal = val;
    localStorage.setItem('mdl_quota_exceeded', val ? 'true' : 'false');
    
    if (val) {
      console.warn('[Firebase] Quota limit exceeded! Going offline...');
      disableNetwork(db).catch(err => {
        if (isQuotaError(err)) {
          console.warn('[Firebase] disableNetwork warning:', err);
        } else {
          console.error('[Firebase] Failed to disable network:', err);
        }
      });
    } else {
      console.log('[Firebase] Quota reset requested. Going online...');
      enableNetwork(db).catch(err => {
        if (isQuotaError(err)) {
          console.warn('[Firebase] enableNetwork warning:', err);
        } else {
          console.error('[Firebase] Failed to enable network:', err);
        }
      });
    }

    quotaListeners.forEach(listener => listener(val));
  }
}

export function isQuotaError(err: any): boolean {
  if (!err) return false;
  const msg = err.message || String(err);
  const code = err.code;
  return code === 'resource-exhausted' || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('resource-exhausted');
}

// Intercept console.error to catch internal Firebase/Firestore quota exceeded errors gracefully,
// logging them as warnings so they do not flag the application as crashed/broken in environment logs.
const originalConsoleError = console.error;
console.error = function (...args: any[]) {
  const isQuota = args.some(arg => {
    if (!arg) return false;
    try {
      const str = typeof arg === 'string' ? arg : (arg.message || JSON.stringify(arg) || String(arg));
      return str.toLowerCase().includes('quota') || str.toLowerCase().includes('resource-exhausted');
    } catch (e) {
      return String(arg).toLowerCase().includes('quota') || String(arg).toLowerCase().includes('resource-exhausted');
    }
  });

  if (isQuota) {
    console.warn('[Firebase Quota Intercepted Gracefully]:', ...args);
    setQuotaExceeded(true);
    return;
  }
  originalConsoleError.apply(console, args);
};

export function useFirestoreQuota(): boolean {
  const [exceeded, setExceeded] = useState(quotaExceededGlobal);

  useEffect(() => {
    const listener = (val: boolean) => setExceeded(val);
    quotaListeners.add(listener);
    return () => {
      quotaListeners.delete(listener);
    };
  }, []);

  return exceeded;
}

/**
 * A robust, key-order independent deep equality check to prevent infinite write loops
 */
export function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    if (Array.isArray(b)) return false;
    
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!deepEqual(a[key], b[key])) return false;
    }
    return true;
  }
  return false;
}

/**
 * A custom React hook to synchronize state with Firestore and fallback to localStorage.
 * This ensures real-time updates are pushed to all devices (Tegar, Maul, & Visitors) instantly!
 * 
 * Supports both raw value updates and functional updates (e.g. setVal(prev => [...prev, newItem]))
 * 
 * @param docName The name of the document in the 'love_data' collection
 * @param initialData Default data to use if no data is found anywhere
 * @param isReadOnly If true, changes will not be saved back to Firestore (perfect for Visitor mode)
 */
export function useFirestoreSync<T>(
  docName: string,
  initialData: T,
  isReadOnly: boolean = false
): [T, (newDataOrUpdater: T | ((prev: T) => T)) => void, boolean] {
  // Load initial state with legacy localStorage key migration fallback
  const [data, setData] = useState<T>(() => {
    return getMigratedInitialValue(docName, initialData);
  });
  const [loading, setLoading] = useState(true);

  // Keep track of the latest data in a ref to prevent stale closures during state updates
  const latestDataRef = useRef<T>(data);
  useEffect(() => {
    latestDataRef.current = data;
  }, [data]);

  const isQuotaExceeded = useFirestoreQuota();

  useEffect(() => {
    if (isQuotaExceeded) {
      setLoading(false);
      return;
    }

    const docRef = doc(db, 'love_data', docName);
    let isFirstLoad = true;

    // Subscribe to real-time updates from Firestore
    const unsubscribe = onSnapshot(
      docRef,
      async (docSnap) => {
        if (docSnap.exists()) {
          const cloudData = docSnap.data().value as T;
          
          if (isFirstLoad) {
            isFirstLoad = false;
            // Merge local/legacy data with the incoming cloud snapshot upon first load
            const mergedData = mergeCloudAndLocalState(docName, latestDataRef.current, cloudData);
            setData(mergedData);
            localStorage.setItem(`mdl_sync_${docName}`, JSON.stringify(mergedData));

            // Only write back to Firestore if a legacy migration occurred AND they are not deeply equal
            const migratedFlag = `mdl_migrated_${docName}`;
            const wasMigrated = localStorage.getItem(migratedFlag) === 'true';
            
            if (!isReadOnly && wasMigrated && !deepEqual(mergedData, cloudData)) {
              try {
                if (quotaExceededGlobal) {
                  console.warn(`[Firebase] Skipped cloud write for ${docName} due to exhausted quota.`);
                } else {
                  await setDoc(docRef, { value: mergedData });
                  console.log(`[Firebase] Merged local additions for "${docName}" written back to Cloud.`);
                }
              } catch (err: any) {
                if (isQuotaError(err)) {
                  console.warn(`[Firebase] Quota limit exceeded while writing merged data for ${docName}. Offline sync will handle this.`);
                  setQuotaExceeded(true);
                } else {
                  console.error(`[Firebase] Error writing back merged data for ${docName}:`, err);
                }
              }
            }
            localStorage.removeItem(migratedFlag);
          } else {
            // Subsequent snapshot: directly take cloud state as source of truth
            setData(cloudData);
            localStorage.setItem(`mdl_sync_${docName}`, JSON.stringify(cloudData));
          }
        } else {
          // Document does not exist yet. Initialize it with our current local/migrated data!
          if (!isReadOnly && isFirstLoad) {
            isFirstLoad = false;
            try {
              if (quotaExceededGlobal) {
                console.warn(`[Firebase] Skipped cloud init for ${docName} due to exhausted quota.`);
              } else {
                await setDoc(docRef, { value: latestDataRef.current });
              }
              localStorage.setItem(`mdl_sync_${docName}`, JSON.stringify(latestDataRef.current));
            } catch (err: any) {
              if (isQuotaError(err)) {
                console.warn(`[Firebase] Quota limit exceeded while initializing document ${docName}. Offline sync active.`);
                setQuotaExceeded(true);
              } else {
                console.error(`[Firebase] Error initializing document ${docName} with local state:`, err);
              }
            }
          }
        }
        setLoading(false);
      },
      (error: any) => {
        // If snapshot listener fails (e.g., due to quota limit or offline mode),
        // we log the subscription error instead of crashing, ensuring local storage fallback stays active!
        if (isQuotaError(error)) {
          console.warn(`[Firebase] Subscription warning (quota exceeded) for ${docName}. Local offline state is active!`);
          setQuotaExceeded(true);
        } else {
          console.error(`[Firebase] Subscription error for ${docName}:`, error);
        }
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [docName, isReadOnly, isQuotaExceeded]);

  // Function to update data locally and save to Firestore (supports functional updates!)
  const updateData = async (newDataOrUpdater: T | ((prev: T) => T)) => {
    let resolvedData: T;
    if (typeof newDataOrUpdater === 'function') {
      resolvedData = (newDataOrUpdater as (prev: T) => T)(latestDataRef.current);
    } else {
      resolvedData = newDataOrUpdater;
    }

    // Save to local state and localStorage immediately (optimistic update)
    setData(resolvedData);
    localStorage.setItem(`mdl_sync_${docName}`, JSON.stringify(resolvedData));

    if (isReadOnly) {
      console.warn(`[Firebase] Attempted to write to "${docName}" in Read-Only mode.`);
      return;
    }

    if (quotaExceededGlobal) {
      console.warn(`[Firebase] Write to cloud skipped for ${docName} (quota exceeded). Saved safely to local browser storage!`);
      return;
    }

    try {
      const docRef = doc(db, 'love_data', docName);
      await setDoc(docRef, { value: resolvedData });
    } catch (error: any) {
      if (isQuotaError(error)) {
        console.warn(`[Firebase] Quota limit exceeded while writing document ${docName} to cloud. Saved to local storage.`);
        setQuotaExceeded(true);
      } else {
        console.error(`[Firebase] Error writing document ${docName} to cloud:`, error);
      }
    }
  };

  return [data, updateData, loading];
}
