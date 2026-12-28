import { useSyncExternalStore } from 'react';
import type { SessionStore } from '../simulators/SessionStore';
export const useSession = (store: SessionStore) =>
  useSyncExternalStore(store.subscribe, store.getSnapshot);
