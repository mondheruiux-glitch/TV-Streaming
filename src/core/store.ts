import { useSyncExternalStore } from 'react';
import { resolveId } from './api';
import type { Progress } from './types';

function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>();
  let cache: T | undefined;
  const read = (): T => {
    if (cache === undefined) {
      try {
        const raw = localStorage.getItem(key);
        cache = raw === null ? fallback : (JSON.parse(raw) as T);
      } catch {
        cache = fallback;
      }
    }
    return cache as T;
  };
  return {
    read,
    write(next: T) {
      cache = next;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage full: keep in memory */ }
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => { listeners.delete(l); };
    },
  };
}

// Review data only. Never present unless VITE_DEMO is set.
const demoProgress: Record<string, Progress> = {
  'fd-commanders-of-the-faithful': { episode: 4, watchedSeconds: 1800, totalSeconds: 2880, updatedAt: 4 },
  'show-omar': { episode: 7, watchedSeconds: 1140, totalSeconds: 2760, updatedAt: 3 },
  'fd-the-final-legacy': { episode: 3, watchedSeconds: 2160, totalSeconds: 3240, updatedAt: 2 },
  'show-men-prophet': { episode: 2, watchedSeconds: 720, totalSeconds: 2520, updatedAt: 1 },
};

const progressStore = createStore<Record<string, Progress>>(
  'ic_tv_progress_v1',
  import.meta.env.VITE_DEMO ? demoProgress : {},
);
const listStore = createStore<string[]>('ic_tv_my_list_v1', []);

const adhkarStore = createStore<boolean>('ic_tv_adhkar_v1', true);
const adhkarSeenStore = createStore<string>('ic_tv_adhkar_seen_v1', '');
export interface Account { name: string; email: string; /** ISO date */ since: string; /** Made up, in review builds only */ demo?: boolean }
const accountStore = createStore<Account | null>('ic_tv_account_v1', null);
const cityStore = createStore<string>('ic_tv_city_v1', 'london');

export const useProgress = () => useSyncExternalStore(progressStore.subscribe, progressStore.read);
export const useMyList = () => useSyncExternalStore(listStore.subscribe, listStore.read);
export const useCityId = () => useSyncExternalStore(cityStore.subscribe, cityStore.read);
export const setCityId = (id: string) => cityStore.write(id);
export const useAccount = () => useSyncExternalStore(accountStore.subscribe, accountStore.read);
export const readAccount = accountStore.read;
export const setAccount = (account: Account | null) => accountStore.write(account);
export const useAdhkarOn = () => useSyncExternalStore(adhkarStore.subscribe, adhkarStore.read);
export const setAdhkarOn = (on: boolean) => adhkarStore.write(on);
/** The prayer period that has already had its reminder. */
export const adhkarSeen = adhkarSeenStore.read;
export const setAdhkarSeen = adhkarSeenStore.write;

export function toggleInList(id: string) {
  const cid = resolveId(id);
  const cur = listStore.read();
  listStore.write(cur.includes(cid) ? cur.filter((x) => x !== cid) : [...cur, cid]);
}

/** A show counts as "in progress" until 95% of the current episode is watched. */
export const isResumable = (p?: Progress): p is Progress => !!p && p.watchedSeconds < p.totalSeconds * 0.95;
export const minutesLeft = (p: Progress) => Math.max(1, Math.round((p.totalSeconds - p.watchedSeconds) / 60));
