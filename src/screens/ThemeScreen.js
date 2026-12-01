import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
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
const SLIDE_WIDTH = SCREEN_WIDTH;
const PREVIEW_BOARD_SIZE = Math.min(SCREEN_WIDTH - 64, SCREEN_HEIGHT * 0.42, 310);

const PREVIEW_BOARD_STATE = Object.freeze({
  activePlayers: ['red', 'green', 'yellow', 'blue'],
  currentTurn: 'red',
  status: 'ROLLING',
  movableTokenIds: [],
  isVsAi: false,
  userColor: 'red',
  tokens: {
    red: [
      { id: 'prev_red_0', player: 'red', index: 0, step: -1 },
      { id: 'prev_red_1', player: 'red', index: 1, step: -1 },
      { id: 'prev_red_2', player: 'red', index: 2, step: -1 },
      { id: 'prev_red_3', player: 'red', index: 3, step: 0 },
    ],
    green: [
      { id: 'prev_green_0', player: 'green', index: 0, step: -1 },
      { id: 'prev_green_1', player: 'green', index: 1, step: -1 },
      { id: 'prev_green_2', player: 'green', index: 2, step: -1 },
      { id: 'prev_green_3', player: 'green', index: 3, step: 0 },
    ],
    yellow: [
      { id: 'prev_yellow_0', player: 'yellow', index: 0, step: -1 },
      { id: 'prev_yellow_1', player: 'yellow', index: 1, step: -1 },
      { id: 'prev_yellow_2', player: 'yellow', index: 2, step: -1 },
      { id: 'prev_yellow_3', player: 'yellow', index: 3, step: 0 },
    ],
    blue: [
      { id: 'prev_blue_0', player: 'blue', index: 0, step: -1 },
      { id: 'prev_blue_1', player: 'blue', index: 1, step: -1 },
      { id: 'prev_blue_2', player: 'blue', index: 2, step: -1 },
      { id: 'prev_blue_3', player: 'blue', index: 3, step: 0 },
    ],
  },
});

const NOOP = () => {};

const CATEGORIES = [
  { id: 'all', label: 'All Styles' },
  { id: 'dark', label: 'Dark Mode' },
  { id: 'light', label: 'Light Mode' },
];

export default function ThemeScreen({ onBack, onSelectTheme }) {
  const { appTheme, ludoThemeId, setLudoTheme, ludoThemesList } = useTheme();

  const [selectedThemeId, setSelectedThemeId] = useState(ludoThemeId || 'classic');
  const [activeCategory, setActiveCategory] = useState('all');
  const [saveToast, setSaveToast] = useState(null);

  const carouselRef = useRef(null);
  const pillStripRef = useRef(null);

  const filteredThemes = useMemo(() => {
    return ludoThemesList.filter((t) => {
      if (activeCategory === 'dark') return t.dark;
      if (activeCategory === 'light') return !t.dark;
      return true;
    });
  }, [ludoThemesList, activeCategory]);

  const activeIndex = useMemo(() => {
    const idx = filteredThemes.findIndex((t) => t.id === selectedThemeId);
    return idx >= 0 ? idx : 0;
  }, [filteredThemes, selectedThemeId]);

  const activeThemeObj = filteredThemes[activeIndex] || filteredThemes[0] || ludoThemesList[0];

  // Scroll carousel to currently equipped theme on initial mount
  useEffect(() => {
    const initialIdx = filteredThemes.findIndex((t) => t.id === (ludoThemeId || 'classic'));
    if (initialIdx > 0 && carouselRef.current) {
      const timer = setTimeout(() => {
        carouselRef.current?.scrollToIndex({ index: initialIdx, animated: false });
      }, 40);
      return () => clearTimeout(timer);
    }
  }, []);

  const scrollToThemeIndex = useCallback(
    (index, animated = true) => {
      if (index < 0 || index >= filteredThemes.length) return;
      const target = filteredThemes[index];
      if (!target) return;
      setSelectedThemeId(target.id);
      carouselRef.current?.scrollToIndex({ index, animated });
      pillStripRef.current?.scrollTo({
        x: Math.max(0, index * 116 - SCREEN_WIDTH / 2 + 58),
        animated,
      });
    },
    [filteredThemes]
  );

  const handleCategoryChange = useCallback(
    (catId) => {
      try {
        SoundManager.play('buttonTap');
      } catch (_) {}
      setActiveCategory(catId);
      const nextList = ludoThemesList.filter((t) => {
        if (catId === 'dark') return t.dark;
        if (catId === 'light') return !t.dark;
        return true;
      });
      const existingIdx = nextList.findIndex((t) => t.id === selectedThemeId);
      const targetIdx = existingIdx >= 0 ? existingIdx : 0;
      if (nextList[targetIdx]) {
        setSelectedThemeId(nextList[targetIdx].id);
      }
      setTimeout(() => {
        carouselRef.current?.scrollToIndex({ index: targetIdx, animated: false });
      }, 20);
    },
    [ludoThemesList, selectedThemeId]
  );

  const handleMomentumScrollEnd = useCallback(
    (event) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const newIndex = Math.round(offsetX / SLIDE_WIDTH);
      if (newIndex >= 0 && newIndex < filteredThemes.length) {
        const theme = filteredThemes[newIndex];
        if (theme && theme.id !== selectedThemeId) {
          setSelectedThemeId(theme.id);
          pillStripRef.current?.scrollTo({
            x: Math.max(0, newIndex * 116 - SCREEN_WIDTH / 2 + 58),
            animated: true,
          });
        }
      }
    },
    [filteredThemes, selectedThemeId]
  );

  const handleApplyTheme = useCallback(
    async (themeIdToApply) => {
      try {
        SoundManager.play('buttonTap');
      } catch (_) {}
      const targetId = themeIdToApply || activeThemeObj?.id || 'classic';
      setSelectedThemeId(targetId);
      await setLudoTheme(targetId);
      onSelectTheme?.(targetId);

      setSaveToast('✓ Ludo Board Style Applied!');
      setTimeout(() => {
        setSaveToast(null);
        onBack?.();
      }, 650);
    },
    [activeThemeObj, setLudoTheme, onSelectTheme, onBack]
  );

  const handleStepSlide = useCallback(
    (delta) => {
      const nextIdx = activeIndex + delta;
      if (nextIdx >= 0 && nextIdx < filteredThemes.length) {
        try {
          SoundManager.play('buttonTap');
        } catch (_) {}
        scrollToThemeIndex(nextIdx, true);
      }
    },
    [activeIndex, filteredThemes.length, scrollToThemeIndex]
  );

  const getItemLayout = useCallback(
    (_data, index) => ({
      length: SLIDE_WIDTH,
      offset: SLIDE_WIDTH * index,
      index,
    }),
    []
  );

  const renderSlide = useCallback(
    ({ item }) => {
      const isEquipped = ludoThemeId === item.id;
      return (
        <View style={[styles.slidePage, { width: SLIDE_WIDTH }]}>
          <View
            style={[
              styles.slideCard,
              {
                backgroundColor: appTheme.colors.surface,
                borderColor: isEquipped ? appTheme.colors.primary : appTheme.colors.border,
              },
            ]}
          >
            {/* Card Header Row */}
            <View style={styles.slideCardHeader}>
              <View style={styles.slideTitleGroup}>
                <Text style={styles.slideIcon}>{item.icon}</Text>
                <View>
                  <Text style={[styles.slideName, { color: appTheme.colors.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.slideModeLabel, { color: appTheme.colors.secondaryText }]}>
                    {item.dark ? '🌙 Dark Board' : '☀️ Light Board'}
                  </Text>
                </View>
              </View>

              {isEquipped ? (
                <View style={[styles.inUseBadge, { backgroundColor: appTheme.colors.primary }]}>
                  <Text style={styles.inUseBadgeText}>✓ IN USE</Text>
                </View>
              ) : (
                <View style={styles.swatchRow}>
                  {(item.colors || []).slice(0, 4).map((c, i) => (
                    <View key={i} style={[styles.swatchDot, { backgroundColor: c }]} />
                  ))}
                </View>
              )}
            </View>

            {/* Live Full Ludo Board Preview */}
            <View style={styles.boardPreviewStage}>
              <LudoBoardExact
                state={PREVIEW_BOARD_STATE}
                onSelectToken={NOOP}
                boardSize={PREVIEW_BOARD_SIZE}
                theme={item.id}
                previewMode={true}
              />
            </View>
          </View>
        </View>
      );
    },
    [appTheme, ludoThemeId]
  );

  const isCurrentEquipped = activeThemeObj?.id === ludoThemeId;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: appTheme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={appTheme.colors.surface} />
      <ScreenHeader title="Ludo Board Styles" onBack={onBack} />

      {/* Category Filter Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: appTheme.colors.surface }]}>
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.8}
              onPress={() => handleCategoryChange(cat.id)}
              style={[
                styles.tabBtn,
                isActive && [styles.activeTabBtn, { backgroundColor: appTheme.colors.primary }],
              ]}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Save Toast */}
      {saveToast && (
        <View style={[styles.toastContainer, { backgroundColor: appTheme.colors.primary }]}>
          <Text style={styles.toastText}>{saveToast}</Text>
        </View>
      )}

      {/* Horizontal Swipeable Live Ludo Board Carousel */}
      <View style={styles.carouselWrapper}>
        <FlatList
          ref={carouselRef}
          data={filteredThemes}
          keyExtractor={(item) => item.id}
          renderItem={renderSlide}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          getItemLayout={getItemLayout}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews={true}
        />
      </View>

      {/* Slide Navigation Row (Prev / Counter / Next) */}
      <View style={styles.navControlsRow}>
        <TouchableOpacity
          activeOpacity={0.75}
          disabled={activeIndex <= 0}
          onPress={() => handleStepSlide(-1)}
          style={[
            styles.arrowBtn,
            { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
            activeIndex <= 0 && styles.arrowBtnDisabled,
          ]}
        >
          <Text style={[styles.arrowText, { color: appTheme.colors.text }]}>‹</Text>
        </TouchableOpacity>

        <View style={styles.counterBlock}>
          <Text style={[styles.swipeHintText, { color: appTheme.colors.secondaryText }]}>
            ← Swipe to browse board styles →
          </Text>
          <Text style={[styles.counterText, { color: appTheme.colors.text }]}>
            {activeIndex + 1} / {filteredThemes.length}
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.75}
          disabled={activeIndex >= filteredThemes.length - 1}
          onPress={() => handleStepSlide(1)}
          style={[
            styles.arrowBtn,
            { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
            activeIndex >= filteredThemes.length - 1 && styles.arrowBtnDisabled,
          ]}
        >
          <Text style={[styles.arrowText, { color: appTheme.colors.text }]}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Quick-Jump Horizontal Pill Strip */}
      <View style={styles.pillStripWrapper}>
        <ScrollView
          ref={pillStripRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillStripContent}
        >
          {filteredThemes.map((theme, idx) => {
            const isSelected = idx === activeIndex;
            const isEquipped = ludoThemeId === theme.id;
            return (
              <TouchableOpacity
                key={theme.id}
                activeOpacity={0.8}
                onPress={() => {
                  try {
                    SoundManager.play('buttonTap');
                  } catch (_) {}
                  scrollToThemeIndex(idx, true);
                }}
                style={[
                  styles.quickPill,
                  {
                    backgroundColor: appTheme.colors.surface,
                    borderColor: isSelected
                      ? appTheme.colors.primary
                      : 'rgba(255, 255, 255, 0.1)',
                  },
                  isSelected && { backgroundColor: appTheme.colors.primary + '22' },
                ]}
              >
                <View style={styles.pillMiniSwatch}>
                  {(theme.colors || []).slice(0, 4).map((c, cIdx) => (
                    <View key={cIdx} style={[styles.pillMiniDot, { backgroundColor: c }]} />
                  ))}
                </View>
                <Text
                  style={[
                    styles.pillLabel,
                    { color: isSelected ? appTheme.colors.text : appTheme.colors.secondaryText },
                  ]}
                  numberOfLines={1}
                >
                  {isEquipped ? '✓ ' : ''}
                  {theme.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Sticky Bottom Apply Bar */}
      <View
        style={[
          styles.bottomSaveBar,
          { backgroundColor: appTheme.colors.surface, borderColor: appTheme.colors.border },
        ]}
      >
        <View style={styles.bottomBarTextCol}>
          <Text style={[styles.bottomSelectedLabel, { color: appTheme.colors.secondaryText }]}>
            {isCurrentEquipped ? 'CURRENTLY ACTIVE' : 'SELECTED BOARD STYLE'}
          </Text>
          <Text style={[styles.bottomSelectedValue, { color: appTheme.colors.text }]} numberOfLines={1}>
            {activeThemeObj?.icon} {activeThemeObj?.name}
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handleApplyTheme(activeThemeObj?.id)}
          style={[styles.saveApplyBtn, { backgroundColor: appTheme.colors.primary }]}
        >
          <Text style={styles.saveApplyBtnText}>
            {isCurrentEquipped ? '✓ Equipped' : 'Apply Style'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 6,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabBtn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '700',
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  toastContainer: {
    marginHorizontal: 16,
    marginBottom: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  carouselWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  slidePage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  slideCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1.5,
    paddingVertical: 14,
    paddingHorizontal: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  slideCardHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  slideTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  slideIcon: {
    fontSize: 22,
  },
  slideName: {
    fontSize: 16,
    fontWeight: '800',
  },
  slideModeLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  inUseBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  inUseBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  swatchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  swatchDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  boardPreviewStage: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  navControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  arrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtnDisabled: {
    opacity: 0.35,
  },
  arrowText: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 26,
  },
  counterBlock: {
    alignItems: 'center',
  },
  swipeHintText: {
    fontSize: 11,
    fontWeight: '600',
  },
  counterText: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  pillStripWrapper: {
    height: 54,
    marginBottom: 4,
  },
  pillStripContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  quickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    width: 116,
  },
  pillMiniSwatch: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 14,
    height: 14,
    gap: 2,
  },
  pillMiniDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    flex: 1,
  },
  bottomSaveBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  bottomBarTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  bottomSelectedLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bottomSelectedValue: {
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 2,
  },
  saveApplyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
  },
  saveApplyBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
  },
});
