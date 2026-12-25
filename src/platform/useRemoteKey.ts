import { useEffect, useRef } from 'react';
import { onRemoteKey, type RemoteKey } from './keys';

export function useRemoteKey(key: RemoteKey, handler: () => void) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => onRemoteKey(key, () => latest.current()), [key]);
}
