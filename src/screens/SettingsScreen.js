import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Linking,
  Vibration,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import ScreenHeader from '../components/ui/ScreenHeader';
import { useTheme } from '../context/ThemeContext';
import SoundManager from '../utils/SoundManager';
import { APP_VERSION } from '../components/AppUpdate/AppUpdateModal';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { AD_CONFIG } from '../services';

const SoundIcon = ({ size = 22, color = '#38BDF8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11 5L6 9H2v6h4l5 4V5z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const MuteIcon = ({ size = 22, color = '#64748B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11 5L6 9H2v6h4l5 4V5z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M22 9l-6 6M16 9l6 6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const VibrationIcon = ({ size = 22, color = '#38BDF8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="7" y="3" width="10" height="18" rx="3" stroke={color} strokeWidth={2} />
    <Path
      d="M11 18h2M2 9v6M22 9v6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

const ShareLinkIcon = ({ size = 20, color = '#38BDF8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="18" cy="5" r="3" stroke={color} strokeWidth={1.9} />
    <Circle cx="6" cy="12" r="3" stroke={color} strokeWidth={1.9} />
    <Circle cx="18" cy="19" r="3" stroke={color} strokeWidth={1.9} />
    <Path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" stroke={color} strokeWidth={1.9} />
  </Svg>
);

const StarReviewIcon = ({ size = 20, color = '#FBBF24' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ShieldLockIcon = ({ size = 20, color = '#94A3B8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const MiniMascotGlyph = ({ id, color }) => {
  if (id === 'dog') {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M6 7l-2 5c0 1.5 1 2.5 2.2 2.5M18 7l2 5c0 1.5-1 2.5-2.2 2.5" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
        <Circle cx="12" cy="13" r="6" stroke={color} strokeWidth={1.9} />
        <Circle cx="10" cy="12" r="1" fill={color} />
        <Circle cx="14" cy="12" r="1" fill={color} />
        <Circle cx="12" cy="14.5" r="1.1" fill={color} />
      </Svg>
    );
  }
  if (id === 'cat') {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M6 11V5l4 3h4l4-3v6a6 6 0 1 1-12 0z" stroke={color} strokeWidth={1.9} strokeLinejoin="round" />
        <Circle cx="10" cy="13" r="1" fill={color} />
        <Circle cx="14" cy="13" r="1" fill={color} />
      </Svg>
    );
  }
  if (id === 'lion') {
    return (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="8" stroke={color} strokeWidth={1.8} strokeDasharray="3 2" />
        <Circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth={1.8} />
      </Svg>
    );
  }
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="7" stroke={color} strokeWidth={1.9} />
      <Path d="M7.5 16.5l9-9" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
};

const MASCOT_OPTIONS = [
  { id: 'dog', label: 'Dog' },
  { id: 'cat', label: 'Cat' },
  { id: 'lion', label: 'Lion' },
  { id: 'off', label: 'None' },
];

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.LudoVexaApp';

export default function SettingsScreen({ onBack, onNavigate }) {
  const {
    appTheme,
    ludoTheme,
    ludoThemeId,
    ludoThemesList,
    settings,
    updateSettings,
  } = useTheme();

  const isSoundOn = settings.sound !== false;
  const isHapticsOn = settings.haptics !== false;
  const isShowAdsOn = settings.showAds !== false;
  const centerMascot = settings.centerMascot || 'dog';

  const currentLudoTheme =
    ludoTheme ||
    ludoThemesList?.find((t) => t.id === (settings.ludoTheme || ludoThemeId || 'classic')) ||
    ludoThemesList?.[0] || {
      name: 'Classic Royal',
      colors: ['#238838', '#DDA715', '#2255A4', '#D92525'],
      boardBg: '#F5E6C8',
    };

  const themeColors = currentLudoTheme.colors || ['#238838', '#DDA715', '#2255A4', '#D92525'];
  const miniBoardBg = currentLudoTheme.boardBg || '#1E2646';

  const playTapFeedback = (hapticMs = 20) => {
    try {
      if (isSoundOn) {
        SoundManager.play('buttonTap');
      }
      if (isHapticsOn) {
        Vibration.vibrate(hapticMs);
      }
    } catch (_) {}
  };

  const handleToggleSound = () => {
    const next = !isSoundOn;
    try {
      updateSettings({ sound: next });
      SoundManager.setMuted(!next);
      if (next) {
        SoundManager.play('buttonTap');
      }
      if (isHapticsOn) {
        Vibration.vibrate(20);
      }
    } catch (_) {}
  };

  const handleToggleHaptics = () => {
    const next = !isHapticsOn;
    try {
      updateSettings({ haptics: next });
      if (next) {
        Vibration.vibrate(30);
      }
      if (isSoundOn) {
        SoundManager.play('buttonTap');
      }
    } catch (_) {}
  };

  const handleSelectCenterMascot = (mascotId) => {
    updateSettings({ centerMascot: mascotId });
    playTapFeedback(20);
  };

  const handleShareApp = async () => {
    playTapFeedback(25);
    try {
      await Share.share({
        message: `Let's play Ludo Vexa together! Download now: ${PLAY_STORE_URL}`,
      });
    } catch (_) {}
  };

  const handleOpenPlayStore = () => {
    playTapFeedback(25);
    Linking.openURL(PLAY_STORE_URL).catch(() => {});
  };

  const surface = appTheme.colors.surface;
  const primary = appTheme.colors.primary;
  const textColor = appTheme.colors.text;
  const subtextColor = appTheme.colors.secondaryText || '#94A3B8';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: appTheme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={surface} />
      <ScreenHeader title="Settings" onBack={onBack} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2-Column Tactile Audio & Haptics Tiles */}
        <View style={styles.toggleGrid}>
          <TouchableOpacity
            activeOpacity={0.78}
            onPress={handleToggleSound}
            style={[
              styles.toggleTile,
              {
                backgroundColor: isSoundOn ? `${primary}14` : surface,
                borderColor: isSoundOn ? primary : 'rgba(255,255,255,0.08)',
              },
            ]}
          >
            <View style={styles.tileTopRow}>
              <View
                style={[
                  styles.tileIconBadge,
                  { backgroundColor: isSoundOn ? `${primary}24` : 'rgba(255,255,255,0.06)' },
                ]}
              >
                {isSoundOn ? (
                  <SoundIcon size={20} color={primary} />
                ) : (
                  <MuteIcon size={20} color={subtextColor} />
                )}
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: isSoundOn ? primary : 'rgba(255,255,255,0.08)' },
                ]}
              >
                <Text style={[styles.statusBadgeText, { color: isSoundOn ? '#FFFFFF' : subtextColor }]}>
                  {isSoundOn ? 'ON' : 'OFF'}
                </Text>
              </View>
            </View>
            <Text style={[styles.tileTitle, { color: textColor }]}>Sound FX</Text>
            <Text style={[styles.tileSub, { color: subtextColor }]}>Dice & moves</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.78}
            onPress={handleToggleHaptics}
            style={[
              styles.toggleTile,
              {
                backgroundColor: isHapticsOn ? `${primary}14` : surface,
                borderColor: isHapticsOn ? primary : 'rgba(255,255,255,0.08)',
              },
            ]}
          >
            <View style={styles.tileTopRow}>
              <View
                style={[
                  styles.tileIconBadge,
                  { backgroundColor: isHapticsOn ? `${primary}24` : 'rgba(255,255,255,0.06)' },
                ]}
              >
                <VibrationIcon size={20} color={isHapticsOn ? primary : subtextColor} />
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: isHapticsOn ? primary : 'rgba(255,255,255,0.08)' },
                ]}
              >
                <Text style={[styles.statusBadgeText, { color: isHapticsOn ? '#FFFFFF' : subtextColor }]}>
                  {isHapticsOn ? 'ON' : 'OFF'}
                </Text>
              </View>
            </View>
            <Text style={[styles.tileTitle, { color: textColor }]}>Vibration</Text>
            <Text style={[styles.tileSub, { color: subtextColor }]}>Turn haptics</Text>
          </TouchableOpacity>
        </View>

        {/* Board Theme Card with 2x2 Mini Board Swatch */}
        <View style={[styles.panel, { backgroundColor: surface }]}>
          <View style={styles.themeRow}>
            <View style={[styles.miniBoard, { backgroundColor: miniBoardBg }]}>
              <View style={styles.miniRow}>
                <View style={[styles.miniQuad, { backgroundColor: themeColors[0] }]} />
                <View style={[styles.miniQuad, { backgroundColor: themeColors[1] }]} />
              </View>
              <View style={styles.miniRow}>
                <View style={[styles.miniQuad, { backgroundColor: themeColors[3] }]} />
                <View style={[styles.miniQuad, { backgroundColor: themeColors[2] }]} />
              </View>
            </View>

            <View style={styles.themeInfo}>
              <Text style={[styles.panelLabel, { color: subtextColor }]}>Board Theme</Text>
              <Text style={[styles.themeName, { color: textColor }]} numberOfLines={1}>
                {currentLudoTheme.name || 'Classic'}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                playTapFeedback(20);
                onNavigate?.('theme');
              }}
              style={[styles.changeBtn, { backgroundColor: primary }]}
            >
              <Text style={styles.changeBtnText}>Change</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.panelDivider} />

          {/* Center Mascot Selector */}
          <View style={styles.mascotBlock}>
            <View style={styles.mascotHeader}>
              <Text style={[styles.panelLabel, { color: subtextColor }]}>Center Home Mascot</Text>
            </View>
            <View style={styles.mascotRow}>
              {MASCOT_OPTIONS.map((opt) => {
                const active = centerMascot === opt.id;
                const glyphColor = active ? '#FFFFFF' : subtextColor;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    activeOpacity={0.78}
                    onPress={() => handleSelectCenterMascot(opt.id)}
                    style={[
                      styles.mascotChip,
                      {
                        backgroundColor: active ? primary : 'rgba(255,255,255,0.04)',
                        borderColor: active ? primary : 'rgba(255,255,255,0.09)',
                      },
                    ]}
                  >
                    <MiniMascotGlyph id={opt.id} color={glyphColor} />
                    <Text style={[styles.mascotChipText, { color: glyphColor }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>

        {/* Compact 3-Button Action Bar */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleShareApp}
            style={[styles.actionBtn, { backgroundColor: surface }]}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: 'rgba(56, 189, 248, 0.14)' }]}>
              <ShareLinkIcon size={18} color="#38BDF8" />
            </View>
            <Text style={[styles.actionLabel, { color: textColor }]}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleOpenPlayStore}
            style={[styles.actionBtn, { backgroundColor: surface }]}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: 'rgba(251, 191, 36, 0.14)' }]}>
              <StarReviewIcon size={18} color="#FBBF24" />
            </View>
            <Text style={[styles.actionLabel, { color: textColor }]}>Rate Us</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              playTapFeedback(20);
              onNavigate?.('privacySettings');
            }}
            style={[styles.actionBtn, { backgroundColor: surface }]}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: 'rgba(148, 163, 184, 0.14)' }]}>
              <ShieldLockIcon size={18} color={subtextColor} />
            </View>
            <Text style={[styles.actionLabel, { color: textColor }]}>Privacy</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.versionText, { color: subtextColor }]}>
          Ludo Vexa v{APP_VERSION || '1.0'}
        </Text>
      </ScrollView>

      {isShowAdsOn && (
        <View style={styles.bannerAdWrap}>
          <BannerAd
            unitId={__DEV__ ? TestIds.ADAPTIVE_BANNER : (AD_CONFIG.BANNER_ID || TestIds.ADAPTIVE_BANNER)}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: true }}
            onAdFailedToLoad={(err) => {
              console.log('[SettingsScreen] BannerAd failed to load:', err?.message || err);
            }}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 14,
  },
  toggleGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  toggleTile: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
  },
  tileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tileIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  tileTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  tileSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  panel: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  miniBoard: {
    width: 44,
    height: 44,
    borderRadius: 10,
    padding: 4,
    justifyContent: 'space-between',
    marginRight: 12,
  },
  miniRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  miniQuad: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  themeInfo: {
    flex: 1,
    marginRight: 10,
  },
  panelLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  themeName: {
    fontSize: 15.5,
    fontWeight: '700',
    marginTop: 2,
  },
  changeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  changeBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  panelDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  mascotBlock: {
    padding: 14,
  },
  mascotHeader: {
    marginBottom: 10,
  },
  mascotRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mascotChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  mascotChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  actionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11.5,
    fontWeight: '500',
    opacity: 0.6,
    marginTop: 4,
  },
  bannerAdWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
});
