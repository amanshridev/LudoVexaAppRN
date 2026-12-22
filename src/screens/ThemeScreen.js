import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  StatusBar,
  FlatList,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ui/ScreenHeader';
import LudoBoardExact from '../components/board/LudoBoardExact';
import { useTheme } from '../context/ThemeContext';
import SoundManager from '../utils/SoundManager';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BOARD_SIZE = Math.min(SCREEN_WIDTH - 48, SCREEN_HEIGHT * 0.45, 350);
const THUMB_STEP = 76; // thumbnail width 64 + gap 12

const PLAYERS = ['red', 'green', 'yellow', 'blue'];

const PREVIEW_BOARD_STATE = Object.freeze({
  activePlayers: PLAYERS,
  currentTurn: 'red',
  status: 'ROLLING',
  movableTokenIds: [],
  isVsAi: false,
  userColor: 'red',
  tokens: Object.fromEntries(
    PLAYERS.map((player) => [
      player,
      [0, 1, 2, 3].map((index) => ({
        id: `prev_${player}_${index}`,
        player,
        index,
        step: index === 3 ? 0 : -1,
      })),
    ])
  ),
});

const NOOP = () => { };

const CATEGORIES = [
  { id: 'all', label: 'All boards' },
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
];

const matches = (theme, category) =>
  category === 'all' || (category === 'dark' ? theme.dark : !theme.dark);

const playTap = () => {
  try {
    SoundManager.play('buttonTap');
  } catch (_) { }
};

// Theme ke 4 colors se bana chhota ludo board
function MiniBoard({ colors = [] }) {
  return (
    <View style={styles.mini}>
      {[0, 1, 2, 3].map((i) => (
        <View key={i} style={[styles.miniHome, { backgroundColor: colors[i] }]}>
          <View style={styles.miniYard} />
        </View>
      ))}
      <View style={styles.miniCenter} />
    </View>
  );
}

export default function ThemeScreen({ onBack, onSelectTheme }) {
  const { appTheme, ludoThemeId, setLudoTheme, ludoThemesList } = useTheme();
  const c = appTheme.colors;

  const [selectedId, setSelectedId] = useState(ludoThemeId || 'classic');
  const [category, setCategory] = useState('all');

  const carouselRef = useRef(null);
  const stripRef = useRef(null);

  const themes = useMemo(
    () => ludoThemesList.filter((t) => matches(t, category)),
    [ludoThemesList, category]
  );

  const activeIndex = Math.max(0, themes.findIndex((t) => t.id === selectedId));
  const active = themes[activeIndex] || ludoThemesList[0];
  const isEquipped = active?.id === ludoThemeId;
  const accent = active?.colors?.[0] || c.primary;

  // Selected thumbnail hamesha beech me rahe
  useEffect(() => {
    stripRef.current?.scrollTo({
      x: Math.max(0, activeIndex * THUMB_STEP - SCREEN_WIDTH / 2 + 52),
      animated: true,
    });
  }, [activeIndex]);

  const jumpTo = (index) => {
    playTap();
    setSelectedId(themes[index].id);
    carouselRef.current?.scrollToIndex({ index, animated: true });
  };

  const changeCategory = (id) => {
    playTap();
    const next = ludoThemesList.filter((t) => matches(t, id));
    const index = Math.max(0, next.findIndex((t) => t.id === selectedId));
    setCategory(id);
    if (next[index]) {
      setSelectedId(next[index].id);
      setTimeout(() => {
        carouselRef.current?.scrollToIndex({ index, animated: false });
      }, 20);
    }
  };

  const handleScrollEnd = (e) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    if (themes[index]) setSelectedId(themes[index].id);
  };

  const handleApply = async () => {
    if (!active) return;
    playTap();
    await setLudoTheme(active.id);
    onSelectTheme?.(active.id);
    onBack?.();
  };

  const renderSlide = useCallback(
    ({ item }) => (
      <View style={styles.slide}>
        <View style={[styles.tray, { backgroundColor: c.surface, borderColor: c.border }]}>
          <LudoBoardExact
            state={PREVIEW_BOARD_STATE}
            onSelectToken={NOOP}
            boardSize={BOARD_SIZE}
            theme={item.id}
            previewMode
          />
        </View>
      </View>
    ),
    [c]
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={c.surface} />
      <ScreenHeader title="Board Themes" onBack={onBack} />

      <View style={styles.tabs}>
        {CATEGORIES.map((cat) => {
          const on = category === cat.id;
          return (
            <Pressable key={cat.id} onPress={() => changeCategory(cat.id)} hitSlop={8}>
              <Text style={[styles.tabText, { color: on ? c.text : c.secondaryText }]}>
                {cat.label}
              </Text>
              <View style={[styles.tabLine, on && { backgroundColor: accent }]} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.stage}>
        <FlatList
          ref={carouselRef}
          data={themes}
          keyExtractor={(t) => t.id}
          renderItem={renderSlide}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={activeIndex}
          getItemLayout={(_, index) => ({
            length: SCREEN_WIDTH,
            offset: SCREEN_WIDTH * index,
            index,
          })}
          onMomentumScrollEnd={handleScrollEnd}
          initialNumToRender={1}
          maxToRenderPerBatch={1}
          windowSize={3}
        />
      </View>

      <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
        {active?.name}
      </Text>
      <Text style={[styles.meta, { color: c.secondaryText }]}>
        {isEquipped ? 'You are playing on this board' : 'Swipe to try other boards'}
      </Text>

      <View>
        <ScrollView
          ref={stripRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.strip}
        >
          {themes.map((theme, i) => (
            <Pressable
              key={theme.id}
              onPress={() => jumpTo(i)}
              accessibilityRole="button"
              accessibilityLabel={theme.name}
              accessibilityState={{ selected: i === activeIndex }}
              style={[styles.thumb, i === activeIndex && { borderColor: c.text }]}
            >
              <MiniBoard colors={theme.colors} />
              {theme.id === ludoThemeId && (
                <View style={[styles.tick, { backgroundColor: c.primary }]}>
                  <Text style={[styles.tickText, { color: c.onPrimary || '#FFFFFF' }]}>✓</Text>
                </View>
              )}
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Pressable
        onPress={handleApply}
        disabled={isEquipped}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: isEquipped ? c.card : c.primary },
          pressed && styles.buttonPressed,
        ]}
      >
        <Text
          style={[
            styles.buttonText,
            { color: isEquipped ? c.secondaryText : c.onPrimary || '#FFFFFF' },
          ]}
        >
          {isEquipped ? 'In use' : 'Use this board'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabs: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
    marginTop: 12,
  },
  tabText: { fontSize: 15, fontWeight: '700' },
  tabLine: { height: 3, borderRadius: 2, marginTop: 6 },
  stage: { flex: 1, justifyContent: 'center' },
  slide: { width: SCREEN_WIDTH, alignItems: 'center', justifyContent: 'center' },
  // Moti neeche wali border se board table par rakha hua lagta hai
  tray: {
    padding: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderBottomWidth: 9,
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  meta: { fontSize: 13, textAlign: 'center', marginTop: 2 },
  strip: { paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
  thumb: {
    width: 64,
    height: 64,
    padding: 3,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: 'transparent',
  },
  mini: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  miniHome: {
    width: '50%',
    height: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniYard: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFFFFF' },
  miniCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 10,
    height: 10,
    marginTop: -5,
    marginLeft: -5,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
  tick: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickText: { fontSize: 12, fontWeight: '900' },
  button: {
    marginHorizontal: 20,
    marginBottom: 12,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderBottomWidth: 5,
    borderBottomColor: 'rgba(0, 0, 0, 0.28)',
  },
  buttonPressed: { borderBottomWidth: 2, marginTop: 3 },
  buttonText: { fontSize: 17, fontWeight: '900' },
});