import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SpInAppUpdates, {
  IAUInstallStatus,
  IAUUpdateKind,
  StatusUpdateEvent,
} from 'sp-react-native-in-app-updates';

// Initialize SpInAppUpdates instance
const inAppUpdates = new SpInAppUpdates(false);

export const APP_VERSION = '1.2.0';
export const APP_PACKAGE_ID = 'com.LudoVexaApp';
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${APP_PACKAGE_ID}`;
export const PLAY_STORE_MARKET_URL = `market://details?id=${APP_PACKAGE_ID}`;

export type UpdateModalState = 'available' | 'downloading' | 'downloaded' | 'up_to_date';

// Concise release notes shown in the update sheet
export const RECENT_CHANGELOG = [
  { title: 'Refreshed board themes and corner player docks' },
  { title: 'Improved offline bot AI and safe-tile logic' },
  { title: 'Smoother token animations and lower battery usage' },
];

export interface AppUpdateModalProps {
  autoCheck?: boolean;
}

// Global update check handler & listeners so any screen can trigger checks
type UpdateCheckListener = (isManual: boolean) => void;
const listeners = new Set<UpdateCheckListener>();

export const checkAppUpdate = async (isManual: boolean = false): Promise<void> => {
  listeners.forEach((listener) => listener(isManual));
};

export const openPlayStore = async () => {
  try {
    const supported = await Linking.canOpenURL(PLAY_STORE_MARKET_URL);
    if (supported) {
      await Linking.openURL(PLAY_STORE_MARKET_URL);
      return;
    }
  } catch (_) { }
  try {
    await Linking.openURL(PLAY_STORE_URL);
  } catch (_) {
    Alert.alert('Google Play Store', 'Unable to open Google Play Store.');
  }
};

export default function AppUpdateModal({ autoCheck = true }: AppUpdateModalProps) {
  const [visible, setVisible] = useState(false);
  const [modalState, setModalState] = useState<UpdateModalState>('available');
  const [storeVersion, setStoreVersion] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [downloadDetails, setDownloadDetails] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Core update check implementation
  const performCheck = useCallback(async (isManual: boolean = false) => {
    if (Platform.OS !== 'android') {
      if (isManual) {
        setStoreVersion(APP_VERSION);
        setModalState('up_to_date');
        setVisible(true);
      }
      return;
    }

    try {
      const result = await inAppUpdates.checkNeedsUpdate({
        curVersion: APP_VERSION,
        customVersionComparator: () => 1,
      });

      if (result.shouldUpdate) {
        setStoreVersion(result.storeVersion || null);
        setModalState('available');
        setVisible(true);
      } else if (isManual) {
        // Show rich in-app "Up to Date / What's New" modal so the user gets clear visual details
        setStoreVersion(APP_VERSION);
        setModalState('up_to_date');
        setVisible(true);
      }
    } catch (error: any) {
      console.log('[AppUpdateModal] Update check error:', error);
      if (isManual) {
        // Even if Play Store API fails (e.g. debug/sideload), show the rich modal so user sees status & changelog
        setStoreVersion(APP_VERSION);
        setModalState('up_to_date');
        setVisible(true);
      }
    }
  }, []);

  // Listen for manual trigger calls from Settings or other screens
  useEffect(() => {
    const handleListener: UpdateCheckListener = (isManual) => {
      performCheck(isManual);
    };

    listeners.add(handleListener);
    return () => {
      listeners.delete(handleListener);
    };
  }, [performCheck]);

  // Auto-check once on mount if enabled
  useEffect(() => {
    if (autoCheck && Platform.OS === 'android') {
      const timer = setTimeout(() => {
        performCheck(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [autoCheck, performCheck]);

  // Track flexible update download status
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const listener = (status: StatusUpdateEvent) => {
      const { status: installStatus, bytesDownloaded, totalBytesToDownload } = status;

      if (installStatus === IAUInstallStatus.DOWNLOADING) {
        setModalState('downloading');
        if (totalBytesToDownload > 0) {
          const progress = Math.min(
            100,
            Math.max(0, Math.round((bytesDownloaded / totalBytesToDownload) * 100))
          );
          setDownloadProgress(progress);

          const downloadedMb = (bytesDownloaded / (1024 * 1024)).toFixed(1);
          const totalMb = (totalBytesToDownload / (1024 * 1024)).toFixed(1);
          setDownloadDetails(`${downloadedMb} MB / ${totalMb} MB (${progress}%)`);
        }
      } else if (installStatus === IAUInstallStatus.DOWNLOADED) {
        setModalState('downloaded');
        setDownloadProgress(100);
        setVisible(true);
      } else if (installStatus === IAUInstallStatus.FAILED || installStatus === IAUInstallStatus.CANCELED) {
        setIsUpdating(false);
        setModalState('available');
      }
    };

    inAppUpdates.addStatusUpdateListener(listener);
    return () => {
      inAppUpdates.removeStatusUpdateListener(listener);
    };
  }, []);

  const handleClose = () => {
    setVisible(false);
    setIsUpdating(false);
  };

  const handleStartUpdate = async () => {
    setIsUpdating(true);
    try {
      await inAppUpdates.startUpdate({ updateType: IAUUpdateKind.FLEXIBLE });
      setModalState('downloading');
    } catch (e) {
      console.log('[AppUpdateModal] In-app update failed to launch natively, falling back:', e);
      setIsUpdating(false);
      setVisible(false);
      openPlayStore();
    }
  };

  const handleInstallNow = () => {
    try {
      inAppUpdates.installUpdate();
    } catch (e) {
      console.log('[AppUpdateModal] Failed to install downloaded update:', e);
      openPlayStore();
    }
  };

  if (!visible) return null;

  const isUpToDate = modalState === 'up_to_date';
  const isDownloaded = modalState === 'downloaded';
  const isDownloading = modalState === 'downloading';

  return (
    <Modal
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdropTap}
          activeOpacity={1}
          onPress={handleClose}
        />

        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.handleBar} />

          {/* App Identity Row */}
          <View style={styles.appRow}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.appLogo}
              resizeMode="cover"
            />
            <View style={styles.appInfo}>
              <Text style={styles.appName}>Ludo Vexa</Text>
              <Text style={styles.versionText}>
                {storeVersion && !isUpToDate
                  ? `Version ${storeVersion} (Current: ${APP_VERSION})`
                  : `Version ${APP_VERSION}`}
              </Text>
            </View>
          </View>

          {/* Main Heading & Message */}
          <Text style={styles.title}>
            {isUpToDate
              ? 'You’re up to date'
              : isDownloaded
                ? 'Update ready to install'
                : isDownloading
                  ? 'Downloading update...'
                  : 'Update available'}
          </Text>

          <Text style={styles.subtitle}>
            {isUpToDate
              ? 'Ludo Vexa is running the latest version.'
              : isDownloaded
                ? 'Restart the app to apply the new update.'
                : isDownloading
                  ? 'Downloading in the background. You can keep playing.'
                  : 'A newer version is available on Google Play.'}
          </Text>

          {/* Simple Release Notes (Only when update is available or manually checked) */}
          {(modalState === 'available' || isUpToDate) && (
            <View style={styles.notesBlock}>
              <Text style={styles.notesHeading}>What’s new</Text>
              {RECENT_CHANGELOG.map((item, idx) => (
                <Text key={idx} style={styles.noteLine}>
                  •  {item.title}
                </Text>
              ))}
            </View>
          )}

          {/* Progress Bar when Downloading */}
          {isDownloading && (
            <View style={styles.progressWrap}>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${downloadProgress}%` }]} />
              </View>
              <Text style={styles.progressLabel}>
                {downloadDetails || `${downloadProgress}%`}
              </Text>
            </View>
          )}

          {/* Bottom Actions */}
          {isUpToDate ? (
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleClose}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>OK</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ghostBtn}
                onPress={openPlayStore}
                activeOpacity={0.7}
              >
                <Text style={styles.ghostBtnText}>View on Google Play</Text>
              </TouchableOpacity>
            </View>
          ) : isDownloaded ? (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: '#10B981' }]}
                onPress={handleInstallNow}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Restart & Install</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ghostBtn}
                onPress={handleClose}
                activeOpacity={0.7}
              >
                <Text style={styles.ghostBtnText}>Later</Text>
              </TouchableOpacity>
            </View>
          ) : isDownloading ? (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: '#1E293B' }]}
                onPress={handleClose}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>Hide</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.primaryBtn, isUpdating && { opacity: 0.7 }]}
                onPress={handleStartUpdate}
                disabled={isUpdating}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>
                  {isUpdating ? 'Starting...' : 'Update Now'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ghostBtn}
                onPress={handleClose}
                activeOpacity={0.7}
              >
                <Text style={styles.ghostBtnText}>Not now</Text>
              </TouchableOpacity>
            </View>
          )}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  backdropTap: {
    flex: 1,
  },
  sheet: {
    backgroundColor: '#111827',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignSelf: 'center',
    marginBottom: 18,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  appLogo: {
    width: 44,
    height: 44,
    borderRadius: 11,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
  },
  versionText: {
    color: '#9CA3AF',
    fontSize: 12.5,
    marginTop: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: '#9CA3AF',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  notesBlock: {
    marginBottom: 20,
    gap: 6,
  },
  notesHeading: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  noteLine: {
    color: '#9CA3AF',
    fontSize: 13.5,
    lineHeight: 19,
  },
  progressWrap: {
    marginBottom: 20,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  progressLabel: {
    color: '#9CA3AF',
    fontSize: 12,
    textAlign: 'right',
  },
  actions: {
    gap: 8,
  },
  primaryBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  ghostBtn: {
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtnText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
});
