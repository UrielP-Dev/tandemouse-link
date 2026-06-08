import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { firestoreUserRepository } from '../repositories/FirestoreUserRepository';

export async function registerPushToken(uid: string): Promise<void> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return;

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  await firestoreUserRepository.updateUser(uid, { pushToken: token });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('pings', {
      name: 'Pings',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#F2BED1',
    });
  }
}
