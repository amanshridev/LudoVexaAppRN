import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import Svg, {
  Polygon,
  Defs,
  LinearGradient,
  Stop,
  Circle,
  Path,
  Ellipse,
  G,
} from 'react-native-svg';
import { PLAYER_COLORS } from '../../theme/colors';

const MascotArtwork = React.memo(function MascotArtwork({
  size,
  mascot = 'dog',
  isHappy = false,
  particleAnim,
  blinkAnim,
}) {
  const particleTranslateY = particleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: isHappy ? [2, -4] : [0, 4.5],
  });
  const particleOpacity = particleAnim.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: isHappy ? [0.4, 1, 1, 0.35] : [0.3, 1, 0.9, 0.15],
  });

  // Render character-specific head/ears/body SVG
  const renderCharacter = () => {
    if (mascot === 'cat') {
      return (
        <G>
          {/* Kitty sitting body */}
          <Ellipse cx="50" cy="71" rx="13" ry="11" fill="#F8FAFC" />
          <Ellipse cx="50" cy="72" rx="8" ry="9" fill="#FFF1F2" />
          {/* Tail */}
          <Path
            d="M 62 76 Q 74 72 72 60"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Paws */}
          <Ellipse cx="44" cy="80" rx="4" ry="2.8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.7" />
          <Ellipse cx="56" cy="80" rx="4" ry="2.8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.7" />

          {/* Pointy Cat Ears */}
          <Polygon points="34,42 32,26 44,34" fill="#E2E8F0" />
          <Polygon points="35.5,39.5 34.2,29.5 42,35" fill="#FDA4AF" />
          <Polygon points="66,42 68,26 56,34" fill="#E2E8F0" />
          <Polygon points="64.5,39.5 65.8,29.5 58,35" fill="#FDA4AF" />

          {/* Head */}
          <Ellipse cx="50" cy="46" rx="15.5" ry="13.5" fill="#F8FAFC" />
          {/* Forehead tabby stripes */}
          <Path d="M 50 33 L 50 37.5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
          <Path d="M 46 34 L 47 37.5" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <Path d="M 54 34 L 53 37.5" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />

          {/* Pink cheeks & whiskers */}
          <Ellipse cx="39" cy="50" rx="2.6" ry="1.5" fill="#FDA4AF" opacity="0.6" />
          <Ellipse cx="61" cy="50" rx="2.6" ry="1.5" fill="#FDA4AF" opacity="0.6" />
          <Path d="M 31 47 L 37 48 M 31 51 L 37 50.5" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
          <Path d="M 69 47 L 63 48 M 69 51 L 63 50.5" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />

          {/* Nose & Mouth */}
          <Polygon points="48,49 52,49 50,51.5" fill="#FB7185" />
          {isHappy ? (
            <Path d="M 46.5 53.5 Q 50 56.5 53.5 53.5" fill="none" stroke="#334155" strokeWidth="1.3" strokeLinecap="round" />
          ) : (
            <Path d="M 47 55 Q 50 52.8 53 55" fill="none" stroke="#334155" strokeWidth="1.2" strokeLinecap="round" />
          )}
        </G>
      );
    }

    if (mascot === 'lion') {
      return (
        <G>
          {/* Lion body */}
          <Ellipse cx="50" cy="72" rx="13.5" ry="11" fill="#F59E0B" />
          <Ellipse cx="50" cy="73" rx="8" ry="8.5" fill="#FEF3C7" />
          <Ellipse cx="44" cy="80" rx="4.2" ry="2.8" fill="#FDE68A" />
          <Ellipse cx="56" cy="80" rx="4.2" ry="2.8" fill="#FDE68A" />

          {/* Fluffy Mane */}
          <Circle cx="50" cy="45" r="19" fill="#B45309" />
          <Circle cx="36" cy="36" r="6" fill="#B45309" />
          <Circle cx="64" cy="36" r="6" fill="#B45309" />
          <Circle cx="33" cy="47" r="6" fill="#B45309" />
          <Circle cx="67" cy="47" r="6" fill="#B45309" />
          <Circle cx="50" cy="29" r="6.5" fill="#B45309" />

          {/* Round Ears */}
          <Circle cx="37" cy="34" r="4" fill="#F59E0B" />
          <Circle cx="63" cy="34" r="4" fill="#F59E0B" />

          {/* Face */}
          <Ellipse cx="50" cy="46" rx="13.5" ry="12.5" fill="#FBBF24" />
          <Ellipse cx="50" cy="51.5" rx="7.5" ry="5.5" fill="#FEF3C7" />

          {/* Nose & Mouth */}
          <Polygon points="47.5,48.5 52.5,48.5 50,51.5" fill="#78350F" />
          {isHappy ? (
            <Path d="M 46.5 54 Q 50 57 53.5 54" fill="none" stroke="#451A03" strokeWidth="1.3" strokeLinecap="round" />
          ) : (
            <Path d="M 47 55.5 Q 50 53.5 53 55.5" fill="none" stroke="#451A03" strokeWidth="1.2" strokeLinecap="round" />
          )}
        </G>
      );
    }

    // Default: Beagle Puppy ('dog')
    return (
      <G>
        {/* Sitting body & chest */}
        <Ellipse cx="50" cy="70" rx="14" ry="12" fill="url(#puppyFur)" />
        <Ellipse cx="50" cy="71" rx="9" ry="10.5" fill="#FFF7ED" />

        {/* Hind & front paws */}
        <Ellipse cx="34.5" cy="78" rx="5.5" ry="3.2" fill="#FFF7ED" />
        <Ellipse cx="65.5" cy="78" rx="5.5" ry="3.2" fill="#FFF7ED" />
        <Ellipse cx="44" cy="79.5" rx="4.2" ry="3" fill="#FFF7ED" stroke="#E7D3C1" strokeWidth="0.6" />
        <Ellipse cx="56" cy="79.5" rx="4.2" ry="3" fill="#FFF7ED" stroke="#E7D3C1" strokeWidth="0.6" />

        {/* Floppy ears */}
        <Path
          d="M 35 37 C 26 39, 25 56, 30 60 C 34 62, 37 54, 37 46 Z"
          fill="url(#puppyEar)"
        />
        <Path
          d="M 65 37 C 74 39, 75 56, 70 60 C 66 62, 63 54, 63 46 Z"
          fill="url(#puppyEar)"
        />

        {/* Head base */}
        <Ellipse cx="50" cy="45" rx="15.5" ry="14" fill="url(#puppyFur)" />
        {/* Beagle white blaze & muzzle */}
        <Path
          d="M 50 31 C 47 31, 46.5 38, 45 43 C 41 44, 36.5 47, 37 52 C 37.5 57, 43 59, 50 59 C 57 59, 62.5 57, 63 52 C 63.5 47, 59 44, 55 43 C 53.5 38, 53 31, 50 31 Z"
          fill="#FFF7ED"
        />

        {/* Eyebrows & Mouth */}
        {isHappy ? (
          <>
            <Path d="M 39 39.5 Q 42.5 37.5 45.5 39.5" fill="none" stroke="#6E3B14" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M 54.5 39.5 Q 57.5 37.5 61 39.5" fill="none" stroke="#6E3B14" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M 46.5 54 Q 50 57.5 53.5 54" fill="none" stroke="#3B2314" strokeWidth="1.3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <Path d="M 39 40.5 L 45.5 38.5" fill="none" stroke="#6E3B14" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M 61 40.5 L 54.5 38.5" fill="none" stroke="#6E3B14" strokeWidth="1.2" strokeLinecap="round" />
            <Path d="M 47 55.5 Q 50 53.5 53 55.5" fill="none" stroke="#3B2314" strokeWidth="1.2" strokeLinecap="round" />
          </>
        )}

        {/* Nose */}
        <Ellipse cx="50" cy="49.5" rx="3.2" ry="2.3" fill="#2E1A0F" />
        <Ellipse cx="49" cy="48.8" rx="1" ry="0.6" fill="#FFFFFF" opacity="0.5" />
      </G>
    );
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Base Character Layer */}
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="puppyFur" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#E09145" />
            <Stop offset="100%" stopColor="#B86B28" />
          </LinearGradient>
          <LinearGradient id="puppyEar" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#B86B28" />
            <Stop offset="100%" stopColor="#8A4B16" />
          </LinearGradient>
        </Defs>
        {renderCharacter()}
      </Svg>

      {/* Animated Blinking Eyes Layer */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{ scaleY: blinkAnim }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Circle cx="42.5" cy="44" r="3" fill="#1C120C" />
          <Circle cx="57.5" cy="44" r="3" fill="#1C120C" />
          <Circle cx="41.6" cy="43" r="1" fill="#FFFFFF" />
          <Circle cx="56.6" cy="43" r="1" fill="#FFFFFF" />
        </Svg>
      </Animated.View>

      {/* Animated Teardrops / Floating Heart Layer */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: particleOpacity,
            transform: [{ translateY: particleTranslateY }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <LinearGradient id="puppyTear" x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#BAE6FD" />
              <Stop offset="100%" stopColor="#38BDF8" />
            </LinearGradient>
          </Defs>
          {isHappy ? (
            <Path
              d="M 50 24.5 C 48.5 22, 45 22.5, 45 25.3 C 45 27.5, 50 30, 50 30 C 50 30, 55 27.5, 55 25.3 C 55 22.5, 51.5 22, 50 24.5 Z"
              fill="#FF3B5C"
            />
          ) : (
            <>
              <Path d="M 40.5 47.5 C 39 50.5, 39 53, 40.5 53.5 C 42 53, 42 50.5, 40.5 47.5 Z" fill="url(#puppyTear)" />
              <Path d="M 59.5 47.5 C 58 50.5, 58 53, 59.5 53.5 C 61 53, 61 50.5, 59.5 47.5 Z" fill="url(#puppyTear)" />
            </>
          )}
        </Svg>
      </Animated.View>
    </View>
  );
});

function CenterHome3D({
  size = 70,
  theme = 'classic',
  palette = null,
  rescuedCount = 0,
  centerMascot = 'dog',
}) {
  const red = palette?.red
    ? { primary: palette.red.base, dark: palette.red.dark || palette.red.base }
    : PLAYER_COLORS.red;
  const green = palette?.green
    ? { primary: palette.green.base, dark: palette.green.dark || palette.green.base }
    : PLAYER_COLORS.green;
  const yellow = palette?.yellow
    ? { primary: palette.yellow.base, dark: palette.yellow.dark || palette.yellow.base }
    : PLAYER_COLORS.yellow;
  const blue = palette?.blue
    ? { primary: palette.blue.base, dark: palette.blue.dark || palette.blue.base }
    : PLAYER_COLORS.blue;

  const gradSuffix = String(theme || 'classic').replace(/[^a-zA-Z0-9_]/g, '');
  const redGradId = `redGrad_${gradSuffix}`;
  const greenGradId = `greenGrad_${gradSuffix}`;
  const yellowGradId = `yellowGrad_${gradSuffix}`;
  const blueGradId = `blueGrad_${gradSuffix}`;
  const centerFill = palette?.centerBg || (palette?.isDark ? '#0F172A' : '#1E1815');
  const centerRing = palette?.centerRing || palette?.frameBorder || '#D4AF37';

  const isDogMaze = theme === 'dog_maze';
  const showAnimatedMascot = centerMascot && centerMascot !== 'off';
  const isHappy = rescuedCount > 0;

  // Lottie-style continuous animation values
  const bobAnim = useRef(new Animated.Value(0)).current;
  const tiltAnim = useRef(new Animated.Value(0)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const particleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!showAnimatedMascot) {
      return undefined;
    }

    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: isHappy ? 550 : 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: isHappy ? 550 : 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const tiltLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(tiltAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(tiltAnim, {
          toValue: -1,
          duration: 2800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(tiltAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(2400),
        Animated.timing(blinkAnim, {
          toValue: 0.12,
          duration: 90,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 110,
          useNativeDriver: true,
        }),
      ])
    );

    const particleLoop = Animated.loop(
      Animated.timing(particleAnim, {
        toValue: 1,
        duration: isHappy ? 1300 : 1700,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      })
    );

    bobLoop.start();
    tiltLoop.start();
    blinkLoop.start();
    particleLoop.start();

    return () => {
      bobLoop.stop();
      tiltLoop.stop();
      blinkLoop.stop();
      particleLoop.stop();
    };
  }, [showAnimatedMascot, isHappy, bobAnim, tiltAnim, blinkAnim, particleAnim]);

  const translateY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, isHappy ? -3 : -1.5],
  });
  const scale = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.985, isHappy ? 1.045 : 1.02],
  });
  const rotate = tiltAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-2.5deg', '0deg', '2.5deg'],
  });

  if (showAnimatedMascot) {
    return (
      <View
        style={[
          styles.container,
          styles.dogMazeContainer,
          { width: size, height: size, backgroundColor: isDogMaze ? '#1E2544' : centerFill },
        ]}
      >
        <Svg width={size} height={size} viewBox="0 0 100 100">
          {/* 4-player home entry corner wedges */}
          <Polygon points="0,0 50,50 0,100" fill={green.primary} opacity={isDogMaze ? '0.18' : '0.32'} />
          <Polygon points="0,0 100,0 50,50" fill={yellow.primary} opacity={isDogMaze ? '0.18' : '0.32'} />
          <Polygon points="100,0 100,100 50,50" fill={blue.primary} opacity={isDogMaze ? '0.18' : '0.32'} />
          <Polygon points="0,100 100,100 50,50" fill={red.primary} opacity={isDogMaze ? '0.18' : '0.32'} />

          {/* Inner dark navy stage */}
          <Path d="M 14 14 L 86 14 L 86 86 L 14 86 Z" fill={isDogMaze ? '#1D2442' : centerFill} />

          {/* Signature Golden-Amber Arrow Rescue Frame */}
          <Path
            d="M 68 14 L 15 14 L 15 86 L 85 86 L 85 21"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M 80.5 25.5 L 85 17.5 L 89.5 25.5"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>

        {/* Animated Lottie-like Mascot */}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [{ translateY }, { scale }, { rotate }],
            },
          ]}
        >
          <MascotArtwork
            size={size}
            mascot={centerMascot}
            isHappy={isHappy}
            particleAnim={particleAnim}
            blinkAnim={blinkAnim}
          />
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={redGradId} x1="0%" y1="50%" x2="50%" y2="50%">
            <Stop offset="0%" stopColor={red.dark} />
            <Stop offset="100%" stopColor={red.primary} />
          </LinearGradient>
          <LinearGradient id={greenGradId} x1="50%" y1="0%" x2="50%" y2="50%">
            <Stop offset="0%" stopColor={green.dark} />
            <Stop offset="100%" stopColor={green.primary} />
          </LinearGradient>
          <LinearGradient id={yellowGradId} x1="100%" y1="50%" x2="50%" y2="50%">
            <Stop offset="0%" stopColor={yellow.dark} />
            <Stop offset="100%" stopColor={yellow.primary} />
          </LinearGradient>
          <LinearGradient id={blueGradId} x1="50%" y1="100%" x2="50%" y2="50%">
            <Stop offset="0%" stopColor={blue.dark} />
            <Stop offset="100%" stopColor={blue.primary} />
          </LinearGradient>
        </Defs>

        {/* 4 Colored Victory Triangles meeting at Center (50, 50) */}
        <Polygon points="0,0 50,50 0,100" fill={`url(#${greenGradId})`} />
        <Polygon points="0,0 100,0 50,50" fill={`url(#${yellowGradId})`} />
        <Polygon points="100,0 100,100 50,50" fill={`url(#${blueGradId})`} />
        <Polygon points="0,100 100,100 50,50" fill={`url(#${redGradId})`} />

        {/* Center Crown Pedestal */}
        <Circle cx="50" cy="50" r="16" fill={centerFill} stroke={centerRing} strokeWidth="2.5" />
        <Circle cx="50" cy="50" r="10.5" fill={centerRing} opacity="0.88" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    overflow: 'hidden',
  },
  dogMazeContainer: {
    backgroundColor: '#1E2544',
  },
});

export default React.memo(CenterHome3D);
