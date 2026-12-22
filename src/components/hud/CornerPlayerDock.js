import React, { useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { PLAYER_COLORS } from '../../theme/colors.js';
import PinToken3D from '../3d/PinToken3D.js';
import Cube3DFlippingDice from '../3d/Cube3DFlippingDice.js';
import { RobotIcon } from '../ui/AppIcons.js';

/**
 * Modern Unified Corner Player Dock:
 * - Single cohesive glass/dark card combining Player Avatar, Name, Role & 3D Dice
 * - Active turn highlight with player-colored glow & smooth bottom timer bar
 * - Crisp vector bot indicator (no clipped emojis)
 * - Symmetric layout (Dice always faces the board center)
 */
function CornerPlayerDock({
  player = 'red',
  playerName = '',
  diceValue = 6,
  isTurn = false,
  isRolling = false,
  onRoll,
  canRoll = false,
  isBot = false,
  layout = 'left-badge', // 'left-badge': [Profile | Dice], 'right-badge': [Dice | Profile]
}) {
  const { width: screenWidth } = useWindowDimensions();
  const isSmall = screenWidth < 380;

  // Responsive dimensions
  const avatarBoxSize = isSmall ? 34 : 38;
  const pinSize = isSmall ? 18 : 20;
  const diceWellSize = isSmall ? 40 : 44;
  const diceSize = isSmall ? 30 : 34;
  const profileWidth = isSmall ? 66 : 74;

  const pColor = PLAYER_COLORS[player] || PLAYER_COLORS.red;
  const isYou = playerName === 'You';
  const displayName = isYou ? 'You' : playerName || player.toUpperCase();

  // Animation values
  const arrowBounceAnim = useRef(new Animated.Value(0)).current;
  const cardPulseAnim = useRef(new Animated.Value(1)).current;
  const timerAnim = useRef(new Animated.Value(1)).current;

  // 1. Downward arrow bouncy animation when player can roll
  useEffect(() => {
    if (isTurn && canRoll) {
      const arrowLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(arrowBounceAnim, {
            toValue: 4,
            duration: 340,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(arrowBounceAnim, {
            toValue: 0,
            duration: 340,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ])
      );
      arrowLoop.start();
      return () => arrowLoop.stop();
    } else {
      arrowBounceAnim.setValue(0);
    }
  }, [isTurn, canRoll, arrowBounceAnim]);

  // 2. Subtle active card scale
  useEffect(() => {
    Animated.spring(cardPulseAnim, {
      toValue: isTurn ? 1.03 : 1,
      friction: 7,
      tension: 110,
      useNativeDriver: true,
    }).start();
  }, [isTurn, cardPulseAnim]);

  // 3. 15-second Turn Timer countdown with Native Driver
  useEffect(() => {
    if (isTurn) {
      timerAnim.setValue(1);
      const timerAnimation = Animated.timing(timerAnim, {
        toValue: 0,
        duration: 15000,
        easing: Easing.linear,
        useNativeDriver: true,
      });
      timerAnimation.start();
      return () => timerAnimation.stop();
    } else {
      timerAnim.setValue(1);
    }
  }, [isTurn, timerAnim]);

  const cardWidth = profileWidth + diceWellSize + 24;

  // Section 1: Avatar + Name integrated cleanly
  const renderProfile = () => (
    <View style={[styles.profileSection, { width: profileWidth }]}>
      <View style={styles.avatarRow}>
        <View
          style={[
            styles.avatarWell,
            {
              width: avatarBoxSize,
              height: avatarBoxSize,
              borderRadius: avatarBoxSize / 2,
              backgroundColor: isTurn ? `${pColor.primary}30` : `${pColor.primary}18`,
              borderColor: isTurn ? pColor.primary : `${pColor.primary}70`,
            },
          ]}
        >
          <PinToken3D token={{ player }} size={pinSize} />
        </View>

        {isBot && (
          <View style={styles.botTag}>
            <RobotIcon size={9} color="#38BDF8" />
          </View>
        )}
      </View>

      <Text
        style={[
          styles.nameText,
          { color: isTurn ? '#FFFFFF' : '#CBD5E1' },
          isYou && isTurn && { color: '#FDE047' },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
      >
        {displayName}
      </Text>
    </View>
  );

  // Section 2: Dice Well + Bouncing ROLL indicator
  const renderDice = () => (
    <View style={styles.diceSection}>
      {canRoll && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.arrowPromptWrap,
            { transform: [{ translateY: arrowBounceAnim }] },
          ]}
        >
          <View style={styles.rollBadgePill}>
            <Text style={styles.rollBadgeText}>ROLL</Text>
          </View>
          <Svg width={12} height={7} viewBox="0 0 12 7">
            <Polygon points="6,7 0,0 12,0" fill="#10B981" />
          </Svg>
        </Animated.View>
      )}

      <TouchableOpacity
        activeOpacity={canRoll ? 0.75 : 1}
        onPress={canRoll ? onRoll : undefined}
        disabled={!canRoll}
        style={[
          styles.diceWell,
          {
            width: diceWellSize,
            height: diceWellSize,
            borderColor: isTurn && canRoll ? '#FACC15' : 'rgba(255, 255, 255, 0.1)',
          },
          isTurn && canRoll && styles.diceWellActive,
        ]}
      >
        <Cube3DFlippingDice
          targetValue={diceValue}
          isRolling={isTurn && isRolling}
          onPress={onRoll}
          disabled={!canRoll}
          size={diceSize}
          themeColor={pColor.primary}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.dockCard,
        {
          backgroundColor: isTurn ? '#1A294B' : '#131F3A',
          borderColor: isTurn ? pColor.primary : 'rgba(255, 255, 255, 0.14)',
          opacity: isTurn ? 1 : 0.92,
          transform: [{ scale: cardPulseAnim }],
        },
        isTurn && {
          shadowColor: pColor.primary,
          shadowOpacity: 0.5,
          shadowRadius: 10,
          elevation: 8,
        },
      ]}
    >
      <View style={styles.dockContent}>
        {layout === 'left-badge' ? (
          <>
            {renderProfile()}
            {renderDice()}
          </>
        ) : (
          <>
            {renderDice()}
            {renderProfile()}
          </>
        )}
      </View>

      {/* Turn Countdown Timer Bar flush along bottom of unified card */}
      {isTurn && (
        <View style={styles.timerTrack}>
          <Animated.View
            style={[
              styles.timerFill,
              {
                backgroundColor: pColor.primary,
                transform: [
                  {
                    translateX: timerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-cardWidth, 0],
                    }),
                  },
                ],
              },
            ]}
          />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dockCard: {
    backgroundColor: '#131F3A',
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 9,
    paddingTop: 7,
    paddingBottom: 8,
    position: 'relative',
    overflow: 'visible',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  dockContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  // --- Profile Section ---
  profileSection: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  avatarRow: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWell: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botTag: {
    position: 'absolute',
    bottom: -2,
    right: -4,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameText: {
    color: '#CBD5E1',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.15,
    textAlign: 'center',
  },

  // --- Dice Section ---
  diceSection: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  diceWell: {
    borderRadius: 12,
    backgroundColor: 'rgba(7, 12, 24, 0.55)',
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diceWellActive: {
    backgroundColor: '#0D1B34',
    shadowColor: '#FACC15',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 6,
    elevation: 5,
  },

  // --- Bouncing ROLL Pointer ---
  arrowPromptWrap: {
    position: 'absolute',
    top: -22,
    alignItems: 'center',
    alignSelf: 'center',
    zIndex: 99,
    elevation: 10,
  },
  rollBadgePill: {
    backgroundColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 2,
    elevation: 4,
  },
  rollBadgeText: {
    color: '#FFFFFF',
    fontSize: 7.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  // --- Turn Timer Bar ---
  timerTrack: {
    position: 'absolute',
    bottom: 0,
    left: 6,
    right: 6,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  timerFill: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
  },
});

export default React.memo(CornerPlayerDock);
