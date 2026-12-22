import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Switch,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import ScreenHeader from '../components/ui/ScreenHeader';
import { useTheme } from '../context/ThemeContext';
import SoundManager from '../utils/SoundManager';

const EyeIcon = ({ size = 18, color = '#38BDF8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth={1.9} />
  </Svg>
);

const ShieldCheckIcon = ({ size = 20, color = '#38BDF8' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M9 12l2 2 4-4"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const VISIBILITY = [
  { id: 'public', label: 'Everyone', note: 'Anyone can view your profile stats and recent matches.' },
  { id: 'friends', label: 'Friends', note: 'Only added friends can view your stats and matches.' },
  { id: 'private', label: 'Only Me', note: 'Your stats and match history stay hidden from others.' },
];

const TOGGLES = [
  { key: 'showOnlineStatus', title: 'Online Status', sub: 'Let friends see when you are active' },
  { key: 'showStatsOnLeaderboard', title: 'Leaderboard', sub: 'Show your trophies in weekly rankings' },
  { key: 'allowDirectInvites', title: 'Match Invites', sub: 'Allow room codes and private invites' },
  { key: 'analytics', title: 'Crash Reports', sub: 'Share anonymous diagnostics to fix bugs' },
];

const POLICY = [
  [
    'Information We Collect',
    'Ludo Vexa is built with player privacy first. We only store minimal gameplay stats (matches played, win streaks, and coins) locally on your device.',
  ],
  [
    'Online Services & Ads',
    'Partner networks such as Google AdMob may serve personalized or non-personalized ads using advertising IDs in compliance with Google Play policies.',
  ],
  [
    'Crash Diagnostics',
    'Anonymous stack traces may be logged via Firebase Crashlytics to fix freezes or glitches. You can disable this anytime in Controls.',
  ],
  [
    'Children’s Privacy',
    'Our game does not knowingly collect personally identifiable information from children under the age of 13.',
  ],
  [
    'Contact & Data Requests',
    'For questions or data deletion requests, reach our support team at support@ludovexa.app.',
  ],
];

export default function PrivacySettingsScreen({ onBack }) {
  const { appTheme, settings, updateSettings } = useTheme();
  const c = appTheme.colors;
  const [tab, setTab] = useState('settings');
  const [cacheState, setCacheState] = useState('idle');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const visibility =
    VISIBILITY.find((v) => v.id === settings.profileVisibility) || VISIBILITY[0];

  const feedback = () => {
    try {
      if (settings?.sound !== false) {
        SoundManager.play('buttonTap');
      }
      if (settings?.haptics !== false) {
        Vibration.vibrate(20);
      }
    } catch (_) {}
  };

  const save = (patch) => {
    feedback();
    updateSettings(patch);
  };

  const clearCache = () => {
    feedback();
    setCacheState('busy');
    timer.current = setTimeout(() => {
      setCacheState('done');
      timer.current = setTimeout(() => setCacheState('idle'), 2500);
    }, 450);
  };

  const primary = c.primary || '#38BDF8';
  const surface = c.surface || '#0F172A';
  const textColor = c.text || '#F8FAFC';
  const subtextColor = c.secondaryText || '#94A3B8';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={surface} />
      <ScreenHeader title="Privacy & Policy" onBack={onBack} />

      {/* Segmented Tab Switcher */}
      <View style={[styles.tabTrack, { backgroundColor: surface }]}>
        {[
          ['settings', 'Controls'],
          ['policy', 'Privacy Policy'],
        ].map(([id, label]) => {
          const active = tab === id;
          return (
            <TouchableOpacity
              key={id}
              activeOpacity={0.8}
              onPress={() => {
                feedback();
                setTab(id);
              }}
              style={[styles.tabBtn, active && { backgroundColor: primary }]}
            >
              <Text style={[styles.tabText, { color: active ? '#FFFFFF' : subtextColor }]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {tab === 'settings' ? (
          <>
            {/* Profile Visibility Panel */}
            <View style={[styles.panel, { backgroundColor: surface }]}>
              <View style={styles.panelHeader}>
                <View style={[styles.iconBadge, { backgroundColor: `${primary}20` }]}>
                  <EyeIcon size={18} color={primary} />
                </View>
                <View style={styles.panelHeaderText}>
                  <Text style={[styles.panelTitle, { color: textColor }]}>Profile Visibility</Text>
                  <Text style={[styles.panelSub, { color: subtextColor }]}>{visibility.note}</Text>
                </View>
              </View>

              <View style={styles.chipRow}>
                {VISIBILITY.map((option) => {
                  const active = option.id === visibility.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      activeOpacity={0.78}
                      onPress={() => save({ profileVisibility: option.id })}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: active }}
                      style={[
                        styles.visChip,
                        {
                          backgroundColor: active ? primary : 'rgba(255,255,255,0.04)',
                          borderColor: active ? primary : 'rgba(255,255,255,0.09)',
                        },
                      ]}
                    >
                      <Text style={[styles.visChipText, { color: active ? '#FFFFFF' : subtextColor }]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Privacy Toggles Panel */}
            <View style={[styles.panel, { backgroundColor: surface }]}>
              {TOGGLES.map((item, idx) => {
                const value = settings[item.key] ?? true;
                return (
                  <React.Fragment key={item.key}>
                    {idx > 0 && <View style={styles.divider} />}
                    <View style={styles.toggleRow}>
                      <View style={styles.toggleInfo}>
                        <Text style={[styles.rowTitle, { color: textColor }]}>{item.title}</Text>
                        <Text style={[styles.rowSub, { color: subtextColor }]}>{item.sub}</Text>
                      </View>
                      <Switch
                        value={value}
                        onValueChange={(next) => save({ [item.key]: next })}
                        trackColor={{ false: '#1E293B', true: primary }}
                        thumbColor="#FFFFFF"
                      />
                    </View>
                  </React.Fragment>
                );
              })}
            </View>

            {/* Clear Cache Panel */}
            <View style={[styles.panel, styles.cachePanel, { backgroundColor: surface }]}>
              <View style={styles.toggleInfo}>
                <Text style={[styles.rowTitle, { color: textColor }]}>Temporary Cache</Text>
                <Text style={[styles.rowSub, { color: subtextColor }]}>
                  Clear cached board assets
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={clearCache}
                disabled={cacheState !== 'idle'}
                style={[
                  styles.cacheBtn,
                  {
                    backgroundColor:
                      cacheState === 'done' ? 'rgba(16, 185, 129, 0.16)' : `${primary}20`,
                    borderColor: cacheState === 'done' ? '#10B981' : `${primary}55`,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.cacheBtnText,
                    { color: cacheState === 'done' ? '#34D399' : primary },
                  ]}
                >
                  {{ idle: 'Clear', busy: 'Clearing…', done: 'Cleared' }[cacheState]}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {/* Policy Header Banner */}
            <View style={[styles.policyHero, { backgroundColor: surface }]}>
              <View style={[styles.iconBadge, { backgroundColor: `${primary}20` }]}>
                <ShieldCheckIcon size={20} color={primary} />
              </View>
              <View style={styles.panelHeaderText}>
                <Text style={[styles.panelTitle, { color: textColor }]}>
                  Ludo Vexa Privacy Policy
                </Text>
                <Text style={[styles.panelSub, { color: subtextColor }]}>
                  Last updated November 2026
                </Text>
              </View>
            </View>

            {/* Policy Sections */}
            {POLICY.map(([heading, body], idx) => (
              <View key={heading} style={[styles.policyCard, { backgroundColor: surface }]}>
                <Text style={[styles.policyHeading, { color: textColor }]}>
                  {idx + 1}. {heading}
                </Text>
                <Text style={[styles.policyBody, { color: subtextColor }]}>{body}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabTrack: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 12,
  },
  panel: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  panelHeaderText: {
    flex: 1,
  },
  panelTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  panelSub: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  visChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  toggleInfo: {
    flex: 1,
    paddingRight: 12,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginHorizontal: 14,
  },
  cachePanel: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  cacheBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  cacheBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  policyHero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  policyCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  policyHeading: {
    fontSize: 14.5,
    fontWeight: '700',
    marginBottom: 6,
  },
  policyBody: {
    fontSize: 13,
    lineHeight: 19.5,
  },
});
