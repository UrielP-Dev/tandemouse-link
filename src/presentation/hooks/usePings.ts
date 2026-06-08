import { useCallback, useEffect, useState } from 'react';
import { PingType } from '../../domain/entities/Ping';
import { firestorePingRepository } from '../../infrastructure/repositories/FirestorePingRepository';

export function usePings(coupleId: string | null | undefined, uid: string | undefined) {
  const [lastPingAt, setLastPingAt] = useState<number | null>(null);

  useEffect(() => {
    if (!coupleId) return;
    const unsub = firestorePingRepository.subscribe(coupleId, (pings) => {
      const incoming = pings.find((p) => p.senderId !== uid);
      if (incoming) setLastPingAt(incoming.createdAt);
    });
    return unsub;
  }, [coupleId, uid]);

  const send = useCallback(
    (tipo: PingType) => {
      if (!coupleId || !uid) return;
      firestorePingRepository.send(coupleId, uid, tipo).catch(() => {});
    },
    [coupleId, uid],
  );

  return { send, lastPingAt };
}
