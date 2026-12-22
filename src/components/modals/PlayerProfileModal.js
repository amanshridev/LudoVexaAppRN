import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, View, Text, Modal, Pressable, TextInput, ScrollView,
  Vibration, Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import SoundManager from '../../utils/SoundManager';
import { CoinIcon, CloseIcon } from '../ui/AppIcons';

const AVATAR_OPTIONS = [
  '🦁', '👑', '🐯', '🐺', '🦊', '🦅',
  '🚀', '💎', '🎲', '⚡', '🔥', '🏆',
  '👨‍💼', '👩‍💼', '🥷', '🧙‍♂️', '🦸‍♂️', '🤴',
];

const tap = (ms) => {
  try {
    SoundManager.play('buttonTap');
    Vibration.vibrate(ms);
  } catch (_) { }
};

export default function PlayerProfileModal({ visible, onClose, user, onSaveProfile, theme }) {
  const [name, setName] = useState(user?.name || 'Player 1');
  const [avatar, setAvatar] = useState(user?.avatar || '🦁');
  const [editing, setEditing] = useState(false);
  const enter = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;

  // Reload saved values every time the modal opens
  useEffect(() => {
    if (!visible) return;
    setName(user?.name || 'Player 1');
    setAvatar(user?.avatar || '🦁');
    setEditing(false);
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 9, tension: 65, useNativeDriver: true }).start();
  }, [visible, user?.name, user?.avatar, enter]);

  const selectAvatar = (av) => {
    tap(15);
    setAvatar(av);
    pop.setValue(0.7);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();
  };

  const save = () => {
    tap(25);
    onSaveProfile?.({ ...user, name: name.trim() || 'Player 1', avatar });
    onClose?.();
  };

  const stats = user?.stats || {};
  const winRate = Math.min(100, Math.max(0, Number(stats.winRate) || 0));
  const surface = theme?.colors?.surface || '#111827';
  const primary = theme?.colors?.primary || '#3B82F6';
  const textColor = theme?.colors?.text || '#F9FAFB';
  const sub = theme?.colors?.secondaryText || '#9CA3AF';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Animated.View
          style={[styles.sheet, {
            backgroundColor: surface,
            transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [600, 0] }) }],
          }]}
        >
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <Text style={[styles.sheetTitle, { color: textColor }]}>Profile</Text>
            <View style={styles.headerRight}>
              <View style={styles.coins}>
                <CoinIcon size={15} />
                <Text style={styles.coinsText}>{(user?.coins || 0).toLocaleString()}</Text>
              </View>
              <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                <CloseIcon size={16} color={sub} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Profile Identity Row */}
            <View style={styles.heroRow}>
              <View style={[styles.avatarRing, { borderColor: primary }]}>
                <Animated.Text style={[styles.avatarBig, { transform: [{ scale: pop }] }]}>
                  {avatar}
                </Animated.Text>
              </View>

              <View style={[styles.nameBox, editing && { borderColor: primary }]}>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  onFocus={() => setEditing(true)}
                  onBlur={() => setEditing(false)}
                  maxLength={15}
                  returnKeyType="done"
                  placeholder="Enter your name"
                  placeholderTextColor={sub}
                  style={[styles.nameInput, { color: textColor }]}
                />
                <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"
                    stroke={sub}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
            </View>

            {/* Compact Stats Row */}
            <View style={styles.statsRow}>
              {[
                ['Played', stats.played || 0, textColor],
                ['Won', stats.won || 0, '#34D399'],
                ['Win rate', `${winRate}%`, '#FBBF24'],
              ].map(([label, value, color], idx) => (
                <View key={label} style={[styles.stat, idx > 0 && styles.statBorder]}>
                  <Text style={[styles.statValue, { color }]}>{value}</Text>
                  <Text style={[styles.statLabel, { color: sub }]}>{label}</Text>
                </View>
              ))}
            </View>

            <View style={styles.track}>
              <View style={[styles.fill, { width: `${winRate}%` }]} />
            </View>

            <Text style={[styles.section, { color: sub }]}>Avatar</Text>
            <View style={styles.grid}>
              {AVATAR_OPTIONS.map((av) => {
                const selected = av === avatar;
                return (
                  <View key={av} style={styles.cell}>
                    <Pressable
                      onPress={() => selectAvatar(av)}
                      style={({ pressed }) => [
                        styles.option,
                        selected && { borderColor: primary, backgroundColor: `${primary}28` },
                        pressed && { transform: [{ scale: 0.9 }] },
                      ]}
                    >
                      <Text style={styles.optionEmoji}>{av}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </ScrollView>

          <Pressable
            onPress={save}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: primary },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.buttonText}>Save</Text>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const center = { alignItems: 'center', justifyContent: 'center' };

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.68)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '90%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 18, fontWeight: '700' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  coins: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  coinsText: { color: '#FBBF24', fontWeight: '700', fontSize: 13 },
  closeBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)', ...center },
  scroll: { flexShrink: 1, marginBottom: 16 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatarRing: {
    width: 68,
    height: 68,
    borderRadius: 22,
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.06)',
    ...center,
  },
  avatarBig: { fontSize: 34 },
  nameBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  nameInput: { flex: 1, paddingVertical: 11, fontSize: 16, fontWeight: '700' },
  statsRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  stat: { flex: 1, alignItems: 'center' },
  statBorder: { borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,0.07)' },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 11.5, marginTop: 2 },
  track: { height: 4, borderRadius: 2, marginTop: 10, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.08)' },
  fill: { height: '100%', borderRadius: 2, backgroundColor: '#FBBF24' },
  section: { fontSize: 13, fontWeight: '600', marginTop: 18, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  cell: { width: '16.66%', padding: 4 },
  option: {
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: 'rgba(255,255,255,0.05)',
    ...center,
  },
  optionEmoji: { fontSize: 22 },
  button: {
    height: 48,
    borderRadius: 12,
    ...center,
  },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});