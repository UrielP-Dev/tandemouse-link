"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.onPingCreated = void 0;
const admin = __importStar(require("firebase-admin"));
const firestore_1 = require("firebase-functions/v2/firestore");
admin.initializeApp();
const db = admin.firestore();
const PING_LABELS = {
    panico: { title: '🚨 PÁNICO', body: 'Tu pareja necesita que estés ahí ahora.' },
    carino: { title: '💗 Te quiero mucho', body: 'Tu pareja te mandó un abrazo virtual.' },
    pensando: { title: '💭 Estoy pensando en ti', body: 'Tu pareja te tiene en mente.' },
};
exports.onPingCreated = (0, firestore_1.onDocumentCreated)('couples/{coupleId}/pings/{pingId}', async (event) => {
    const ping = event.data?.data();
    if (!ping)
        return;
    const { senderId, tipo } = ping;
    const coupleId = event.params.coupleId;
    // Get couple to find the other member
    const coupleSnap = await db.doc(`couples/${coupleId}`).get();
    if (!coupleSnap.exists)
        return;
    const members = coupleSnap.data()?.members ?? [];
    const recipientId = members.find((m) => m !== senderId);
    if (!recipientId)
        return;
    // Get recipient's push token
    const recipientSnap = await db.doc(`users/${recipientId}`).get();
    if (!recipientSnap.exists)
        return;
    const pushToken = recipientSnap.data()?.pushToken ?? null;
    if (!pushToken || !pushToken.startsWith('ExponentPushToken'))
        return;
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
});
//# sourceMappingURL=index.js.map