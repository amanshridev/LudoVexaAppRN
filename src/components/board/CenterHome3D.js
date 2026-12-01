import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Svg, { Polygon, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import { PLAYER_COLORS } from '../../theme/colors';

function CenterHome3D({ size = 70, theme = 'classic', palette = null }) {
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
        {/* Left: Green */}
        <Polygon points="0,0 50,50 0,100" fill={`url(#${greenGradId})`} />
        {/* Top: Yellow */}
        <Polygon points="0,0 100,0 50,50" fill={`url(#${yellowGradId})`} />
        {/* Right: Blue */}
        <Polygon points="100,0 100,100 50,50" fill={`url(#${blueGradId})`} />
        {/* Bottom: Red */}
        <Polygon points="0,100 100,100 50,50" fill={`url(#${redGradId})`} />

        {/* Center Crown Pedestal */}
        <Circle cx="50" cy="50" r="16" fill={centerFill} stroke={centerRing} strokeWidth="2.5" />
        <Circle cx="50" cy="50" r="10.5" fill={centerRing} opacity="0.88" />
      </Svg>

      {/* Crown overlay removed to match classic board style */}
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
  crownOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crownText: {
    fontSize: 14,
  },
});

export default React.memo(CenterHome3D);
