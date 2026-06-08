import * as admin from 'firebase-admin';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';

admin.initializeApp();

const db = admin.firestore();

type PingType = 'panico' | 'carino' | 'pensando';

const PING_LABELS: Record<PingType, { title: string; body: string }> = {
  panico: { title: '🚨 PÁNICO', body: 'Tu pareja necesita que estés ahí ahora.' },
  carino: { title: '💗 Te quiero mucho', body: 'Tu pareja te mandó un abrazo virtual.' },
  pensando: { title: '💭 Estoy pensando en ti', body: 'Tu pareja te tiene en mente.' },
};

export const onPingCreated = onDocumentCreated(
  'couples/{coupleId}/pings/{pingId}',
  async (event) => {
    const ping = event.data?.data();
    if (!ping) return;

    const { senderId, tipo } = ping as { senderId: string; tipo: PingType };
    const coupleId = event.params.coupleId;

    // Get couple to find the other member
    const coupleSnap = await db.doc(`couples/${coupleId}`).get();
    if (!coupleSnap.exists) return;
    const members: string[] = coupleSnap.data()?.members ?? [];
    const recipientId = members.find((m) => m !== senderId);
    if (!recipientId) return;

    // Get recipient's push token
    const recipientSnap = await db.doc(`users/${recipientId}`).get();
    if (!recipientSnap.exists) return;
    const pushToken: string | null = recipientSnap.data()?.pushToken ?? null;
    if (!pushToken || !pushToken.startsWith('ExponentPushToken')) return;

    const label = PING_LABELS[tipo] ?? PING_LABELS.pensando;

    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: pushToken,
        title: label.title,
        body: label.body,
        sound: 'default',
        priority: tipo === 'panico' ? 'high' : 'normal',
        channelId: 'pings',
        data: { tipo, coupleId },
      }),
    });
  },
);
