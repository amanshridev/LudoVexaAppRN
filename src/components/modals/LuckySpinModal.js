import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet, View, Text, Modal, Pressable, Animated, Easing,
  Vibration, ActivityIndicator,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import SoundManager from '../../utils/SoundManager';
import { AdService } from '../../services';
import { CoinIcon, CloseIcon } from '../ui/AppIcons';
import { loadSpinData, saveSpinData } from '../../utils/storage';
import { useTheme } from '../../context/ThemeContext';

const PRIZE_AMOUNTS = [100, 500, 250, 1000, 150, 750, 300, 2000];

const R = 128; // wheel radius
const STEP = 360 / PRIZE_AMOUNTS.length;
const WEDGE = 2 * R * Math.tan(Math.PI / PRIZE_AMOUNTS.length) + 1;
const BULBS = 16;
const PIECES = 14;

const sound = (name, ms) => {
  try {
    SoundManager.play(name);
    if (ms) Vibration.vibrate(ms);
  } catch (_) { }
};

export default function LuckySpinModal({
  visible, onClose, onRewardCoins, userCoins = 1000, theme,
}) {
  const { appTheme } = useTheme();
  const activeTheme = theme?.colors ? theme : appTheme;
  const colors = activeTheme?.colors || {};

  const surface = colors.surface || '#0A2238';
  const cardBg = colors.card || '#12304D';
  const elevated = colors.elevated || '#1A4066';
  const primary = colors.primary || '#0284C7';
  const primaryLight = colors.primaryLight || '#38BDF8';
  const primaryDark = colors.primaryDark || '#0369A1';
  const onPrimary = colors.onPrimary || '#FFFFFF';
  const bg = colors.background || '#061524';
  const textColor = colors.text || '#FFFFFF';
  const sub = colors.secondaryText || '#CBD5E1';
  const borderCol = colors.border || 'rgba(255, 255, 255, 0.1)';

  const prizes = React.useMemo(() => {
    const sliceColors = [
      primaryDark,
      primary,
      elevated,
      '#E8457C',
      primaryDark,
      primary,
      elevated,
      '#F59E0B',
    ];
    return PRIZE_AMOUNTS.map((amount, idx) => ({
      id: idx + 1,
      amount,
      color: sliceColors[idx],
    }));
  }, [primaryDark, primary, elevated]);
  const spin = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(0)).current;
  const tick = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const win = useRef(new Animated.Value(0)).current;
  const rotation = useRef(0);
  const busy = useRef(false);
  const timer = useRef(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [isLoadingAd, setIsLoadingAd] = useState(false);
  const [wonPrize, setWonPrize] = useState(null);
  const [canFreeSpin, setCanFreeSpin] = useState(null); // null = checking
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!visible) return;
    setWonPrize(null);
    setMessage(null);
    setIsLoadingAd(false);
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }).start();

    const blink = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]));
    blink.start();

    loadSpinData().then((data) => {
      setCanFreeSpin(data?.lastFreeSpinDate !== new Date().toDateString());
    });
    try { AdService.loadRewardedAd(); } catch (_) { }

    return () => {
      blink.stop();
      clearTimeout(timer.current);
    };
  }, [visible, enter, glow]);

  // Pointer kicks every time a wedge boundary passes under it
  useEffect(() => {
    let last = 0;
    const id = spin.addListener(({ value }) => {
      const slot = Math.floor((value + STEP / 2) / STEP);
      if (slot !== last) {
        last = slot;
        tick.setValue(1);
        Animated.timing(tick, { toValue: 0, duration: 110, useNativeDriver: true }).start();
      }
    });
    return () => spin.removeListener(id);
  }, [spin, tick]);

  const handleSpin = (isAdSpin = false) => {
    if (busy.current) return;
    busy.current = true;
    sound('diceRoll', 30);
    setIsSpinning(true);
    setWonPrize(null);
    setMessage(null);

    const index = Math.floor(Math.random() * prizes.length);
    const selected = prizes[index];
    const base = rotation.current - (rotation.current % 360);
    const target = base + 360 * 6 + ((360 - index * STEP) % 360);

    Animated.sequence([
      // small wind-up before launch
      Animated.timing(spin, {
        toValue: rotation.current - 20, duration: 300,
        easing: Easing.out(Easing.quad), useNativeDriver: true,
      }),
      Animated.timing(spin, {
        toValue: target, duration: 4600,
        easing: Easing.bezier(0.15, 0.7, 0.1, 1), useNativeDriver: true,
      }),
    ]).start(() => {
      rotation.current = target;
      busy.current = false;
      setIsSpinning(false);
      setWonPrize(selected);
      onRewardCoins?.(selected.amount);
      if (!isAdSpin) {
        saveSpinData({ lastFreeSpinDate: new Date().toDateString() });
        setCanFreeSpin(false);
      }
      win.setValue(0);
      Animated.timing(win, { toValue: 1, duration: 900, useNativeDriver: true }).start();
      sound('victorySound', 50);
    });
  };

  const spinSoon = (delay) => {
    timer.current = setTimeout(() => handleSpin(true), delay);
  };

  const handleWatchAdSpin = () => {
    if (busy.current || isLoadingAd) return;
    sound('buttonTap');
    setIsLoadingAd(true);
    setMessage(null);
    let rewarded = false;

    AdService.showRewardedAd(
      () => {
        rewarded = true;
        setIsLoadingAd(false);
        setMessage('Reward unlocked. Spinning now…');
        spinSoon(400);
      },
      () => {
        setIsLoadingAd(false);
        if (rewarded) return;
        if (!AdService.isRewardedReady()) {
          setMessage('Ad is still loading, so this spin is on us.');
          spinSoon(600);
        } else {
          setMessage('Watch the full ad to get your spin.');
        }
      }
    );
  };

  const locked = isSpinning || isLoadingAd;
  const close = () => !locked && onClose?.();
  const rotate = spin.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Animated.View
          style={[styles.sheet, {
            backgroundColor: surface,
            borderColor: borderCol,
            transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [500, 0] }) }],
          }]}
        >
          <View style={styles.handleBar} />
          <View style={styles.header}>
            <View style={styles.balance}>
              <CoinIcon size={15} />
              <Text style={styles.balanceText}>{(userCoins ?? 0).toLocaleString()}</Text>
            </View>
            <Pressable onPress={close} disabled={locked} hitSlop={10} style={styles.closeBtn}>
              <CloseIcon size={16} color={sub} />
            </Pressable>
          </View>

          <Text style={[styles.title, { color: textColor }]}>Lucky Spin</Text>
          <Text style={[styles.subtitle, { color: sub }]}>Win up to 2,000 coins</Text>

          <View style={styles.stage}>
            <View style={[styles.rim, { backgroundColor: cardBg, shadowColor: primary, borderColor: borderCol }]}>
              {Array.from({ length: BULBS }, (_, i) => (
                <Animated.View
                  key={i}
                  style={[styles.bulbArm, {
                    transform: [{ rotate: `${(i * 360) / BULBS}deg` }],
                    opacity: glow.interpolate({ inputRange: [0, 1], outputRange: i % 2 ? [1, 0.25] : [0.25, 1] }),
                  }]}
                >
                  <View style={[styles.bulb, { backgroundColor: primaryLight }]} />
                </Animated.View>
              ))}

              <Animated.View style={[styles.wheel, { backgroundColor: primaryDark, transform: [{ rotate }] }]}>
                {prizes.map((p, i) => (
                  <View key={p.id} style={[styles.slice, { transform: [{ rotate: `${i * STEP}deg` }] }]}>
                    <View style={[styles.triangle, { borderTopColor: p.color }]} />
                    <View style={styles.prize}>
                      <Text style={styles.prizeText}>{p.amount}</Text>
                      <CoinIcon size={14} />
                    </View>
                  </View>
                ))}
              </Animated.View>

              <View style={[styles.hub, { backgroundColor: surface, borderColor: primaryLight }]}>
                <CoinIcon size={28} />
              </View>
            </View>

            <Animated.View
              style={[styles.pointer, {
                transform: [{ rotate: tick.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-24deg'] }) }],
              }]}
            >
              <View style={styles.pointerTip} />
              <View style={styles.pointerHead} />
            </Animated.View>
          </View>

          <Text style={[styles.message, { color: sub }]}>
            {message || (canFreeSpin === false
              ? 'Free spin used today. Watch a short video for another.'
              : 'You get one free spin every day.')}
          </Text>

          <Pressable
            disabled={locked || canFreeSpin === null}
            onPress={() => (canFreeSpin ? handleSpin(false) : handleWatchAdSpin())}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: primary },
              pressed && styles.buttonPressed,
              (locked || canFreeSpin === null) && { opacity: 0.55 },
            ]}
          >
            {isLoadingAd ? (
              <ActivityIndicator color={onPrimary} />
            ) : (
              <View style={styles.btnInner}>
                {!isSpinning && canFreeSpin === false && (
                  <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
                    <Polygon points="6,4 20,12 6,20" fill={onPrimary} />
                  </Svg>
                )}
                <Text style={[styles.buttonText, { color: onPrimary }]}>
                  {isSpinning ? 'Spinning…' : canFreeSpin === false ? 'Watch Ad & Spin' : 'Spin for Free'}
                </Text>
              </View>
            )}
          </Pressable>

          {wonPrize && (
            <View style={[styles.winLayer, { backgroundColor: `${bg}EA` }]}>
              {Array.from({ length: PIECES }, (_, i) => {
                const a = (i / PIECES) * Math.PI * 2;
                const d = i % 2 ? 160 : 115;
                const move = (to) => win.interpolate({ inputRange: [0, 1], outputRange: [0, to] });
                return (
                  <Animated.View
                    key={i}
                    style={[styles.confetti, {
                      backgroundColor: prizes[i % prizes.length].color,
                      opacity: win.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
                      transform: [
                        { translateX: move(Math.cos(a) * d) },
                        { translateY: move(Math.sin(a) * d) },
                        { rotate: `${i * 40}deg` },
                      ],
                    }]}
                  />
                );
              })}
              <Animated.View
                style={[styles.winCard, {
                  transform: [{ scale: win.interpolate({ inputRange: [0, 0.35, 0.55, 1], outputRange: [0.3, 1.1, 1, 1] }) }],
                }]}
              >
                <CoinIcon size={52} />
                <Text style={[styles.winAmount, { color: primaryLight }]}>+{wonPrize.amount.toLocaleString()}</Text>
                <Text style={[styles.winSub, { color: sub }]}>Coins added to your wallet</Text>
                <Pressable onPress={() => setWonPrize(null)} style={[styles.button, styles.winButton, { backgroundColor: primary }]}>
                  <Text style={[styles.buttonText, { color: onPrimary }]}>Collect</Text>
                </Pressable>
              </Animated.View>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const fill = { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 };
const center = { alignItems: 'center', justifyContent: 'center' };

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.68)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 26,
    alignItems: 'center',
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5 },
  balanceText: { color: '#FBBF24', fontWeight: '700', fontSize: 13 },
  closeBtn: { width: 32, height: 32, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)', ...center },
  title: { fontSize: 22, fontWeight: '800', marginTop: 4 },
  subtitle: { fontSize: 13, marginTop: 2 },
  stage: { marginTop: 24, marginBottom: 16, alignItems: 'center' },
  rim: { width: R * 2 + 32, height: R * 2 + 32, borderRadius: R + 16, backgroundColor: '#2A2154', elevation: 12, shadowColor: '#7C4DFF', shadowOpacity: 0.6, shadowRadius: 24, shadowOffset: { width: 0, height: 0 }, ...center },
  bulbArm: { ...fill, alignItems: 'center', paddingTop: 5 },
  bulb: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFE9A8' },
  wheel: { width: R * 2, height: R * 2, borderRadius: R, overflow: 'hidden', backgroundColor: '#4C3BCF' },
  slice: { position: 'absolute', top: 0, left: R - WEDGE / 2, width: WEDGE, height: R * 2, alignItems: 'center' },
  triangle: { width: 0, height: 0, borderTopWidth: R, borderLeftWidth: WEDGE / 2, borderRightWidth: WEDGE / 2, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  prize: { position: 'absolute', top: 16, alignItems: 'center', gap: 3 },
  prizeText: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  hub: { position: 'absolute', width: 64, height: 64, borderRadius: 32, backgroundColor: '#17132E', borderWidth: 4, borderColor: '#FFC857', elevation: 14, ...center },
  pointer: { position: 'absolute', top: -14, width: 30, height: 46, alignItems: 'center', elevation: 16 },
  pointerHead: { position: 'absolute', top: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFFFFF' },
  pointerTip: { position: 'absolute', top: 22, width: 0, height: 0, borderLeftWidth: 12, borderRightWidth: 12, borderTopWidth: 24, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#FFFFFF' },
  message: { fontSize: 13, textAlign: 'center', marginBottom: 12 },
  button: {
    alignSelf: 'stretch',
    height: 50,
    borderRadius: 14,
    backgroundColor: '#F59E0B',
    ...center,
  },
  buttonPressed: { opacity: 0.85 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  buttonText: { color: '#111827', fontSize: 15, fontWeight: '800' },
  winLayer: { ...fill, backgroundColor: 'rgba(10,7,28,0.9)', ...center },
  confetti: { position: 'absolute', width: 9, height: 16, borderRadius: 3 },
  winCard: { width: '80%', alignItems: 'center' },
  winAmount: { color: '#FFC857', fontSize: 52, fontWeight: '900', marginTop: 8 },
  winSub: { color: '#FFFFFF', fontSize: 14, marginBottom: 22 },
  winButton: { flexGrow: 0 },
});