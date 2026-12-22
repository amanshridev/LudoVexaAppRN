import {
  getMessaging,
  requestPermission,
  getToken,
  subscribeToTopic,
  onMessage,
  onNotificationOpenedApp,
  getInitialNotification,
  onTokenRefresh,
  registerDeviceForRemoteMessages,
} from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform, Alert, NativeModules } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

class NotificationService {
  constructor() {
    this._messaging = null;
  }

  getMessagingInstance() {
    if (!this._messaging) {
      try {
        this._messaging = getMessaging();
      } catch (err) {
        console.error('[FCM] Error obtaining messaging instance:', err?.code || '', err?.message || err);
      }
    }
    return this._messaging;
  }

  /**
   * Request Notification permission from user (Android 13+ & iOS)
   */
  async requestUserPermission() {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
          console.log('[FCM] Android 13+ POST_NOTIFICATIONS result:', granted);
          return isGranted;
        }
        console.log('[FCM] Android < 13: notification permission granted by default');
        return true;
      }

      const messagingInst = this.getMessagingInstance();
      if (!messagingInst) {
        console.warn('[FCM] Messaging instance unavailable during permission request');
        return false;
      }

      const authStatus = await requestPermission(messagingInst);
      const enabled = authStatus === 1 || authStatus === 2; // AUTHORIZED = 1, PROVISIONAL = 2

      console.log('[FCM] iOS Authorization status:', authStatus, 'Enabled:', enabled);
      return enabled;
    } catch (error) {
      console.error('[FCM] Error requesting user permission:', error?.code || '', error?.message || error);
      return false;
    }
  }

  /**
   * Always fetch fresh FCM token from Firebase and sync with AsyncStorage
   */
  async getFcmToken() {
    try {
      const messagingInst = this.getMessagingInstance();
      if (!messagingInst) {
        console.warn('[FCM] Cannot fetch token: messaging instance is null');
        return null;
      }

      if (Platform.OS === 'ios') {
        try {
          await registerDeviceForRemoteMessages(messagingInst);
        } catch (regErr) {
          console.warn('[FCM] registerDeviceForRemoteMessages warning:', regErr?.message || regErr);
        }
      }

      console.log('[FCM] Requesting FCM token from Firebase...');
      const fcmToken = await getToken(messagingInst);

      if (fcmToken) {
        console.log('[FCM] ✅ FCM Token generated successfully:', fcmToken);
        await AsyncStorage.setItem('fcm_token', fcmToken);
        return fcmToken;
      }

      console.warn('[FCM] getToken() returned empty/null token');
      return null;
    } catch (error) {
      console.error(
        '[FCM] ❌ Error generating FCM token:',
        error?.code || 'UNKNOWN_CODE',
        error?.message || error,
      );
      try {
        const cachedToken = await AsyncStorage.getItem('fcm_token');
        if (cachedToken) {
          console.log('[FCM] Falling back to cached token:', cachedToken);
          return cachedToken;
        }
      } catch (_) {}
      return null;
    }
  }

  /**
   * Subscribe user to broadcast topic so all users receive notifications sent from Firebase
   */
  async subscribeToAllUsersTopic() {
    try {
      const messagingInst = this.getMessagingInstance();
      if (messagingInst) {
        await subscribeToTopic(messagingInst, 'all_users');
        console.log('[FCM] ✅ Successfully subscribed to topic: all_users');
      }
    } catch (error) {
      console.error('[FCM] ❌ Failed to subscribe to topic all_users:', error?.code || '', error?.message || error);
    }
  }

  /**
   * Initialize notification listeners (Foreground, Background opened, Initial open, Token refresh)
   */
  initListeners() {
    const messagingInst = this.getMessagingInstance();
    if (!messagingInst) {
      return () => {};
    }

    // 1. Foreground message handler (when app is open)
    const unsubscribeForeground = onMessage(messagingInst, async remoteMessage => {
      console.log('[FCM] Foreground notification received:', JSON.stringify(remoteMessage));
      const title =
        remoteMessage.notification?.title ||
        remoteMessage.data?.title ||
        'Ludo Vexa';
      const body =
        remoteMessage.notification?.body ||
        remoteMessage.data?.body ||
        '';

      if (Platform.OS === 'android' && NativeModules.LocalNotification?.showNotification) {
        NativeModules.LocalNotification.showNotification(String(title), String(body));
      } else {
        Alert.alert(String(title), String(body), [{ text: 'OK' }]);
      }
    });

    // 2. Notification opened app while in background
    onNotificationOpenedApp(messagingInst, remoteMessage => {
      console.log('[FCM] App opened from background by notification:', JSON.stringify(remoteMessage));
    });

    // 3. Notification opened app from completely closed (quit) state
    getInitialNotification(messagingInst).then(remoteMessage => {
      if (remoteMessage) {
        console.log('[FCM] App opened from quit state by notification:', JSON.stringify(remoteMessage));
      }
    });

    // 4. Token refreshed by Firebase
    onTokenRefresh(messagingInst, async newToken => {
      console.log('[FCM] 🔄 Token refreshed:', newToken);
      await AsyncStorage.setItem('fcm_token', newToken);
      await this.subscribeToAllUsersTopic();
    });

    return unsubscribeForeground;
  }

  /**
   * Full setup method
   */
  async initialize() {
    console.log('[FCM] Initializing NotificationService...');
    const hasPermission = await this.requestUserPermission();
    console.log('[FCM] Permission granted:', hasPermission);

    // On Android, FCM token generation works regardless of POST_NOTIFICATIONS permission
    if (Platform.OS === 'android' || hasPermission) {
      const token = await this.getFcmToken();
      if (token) {
        await this.subscribeToAllUsersTopic();
      }
    } else {
      console.warn('[FCM] Skipping token fetch on iOS because notification permission was not granted');
    }

    return this.initListeners();
  }
}

const instance = new NotificationService();
export default instance;
