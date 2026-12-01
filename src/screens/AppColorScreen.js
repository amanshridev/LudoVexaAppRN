import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ui/ScreenHeader';
import { useTheme } from '../context/ThemeContext';
import SoundManager from '../utils/SoundManager';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'vibrant', label: 'Vibrant' },
  { id: 'royal', label: 'Royal' },
  { id: 'stealth', label: 'Stealth' },
];

export default function AppColorScreen({ onBack }) {
  const { appTheme, appColor, setAppColor, themesList } = useTheme();
  const [selectedColorId, setSelectedColorId] = useState(appColor || 'ocean');
  const [activeTab, setActiveTab] = useState('all');
  const [saveToast, setSaveToast] = useState(null);

  const filteredThemes = useMemo(() => {
    return themesList.filter((item) => {
      if (activeTab === 'all') return true;
      return item.category === activeTab;
    });
  }, [themesList, activeTab]);

  const activeColorObj = useMemo(
    () => themesList.find((t) => t.id === selectedColorId) || themesList[0],
    [themesList, selectedColorId]
  );

  // Live-preview palette based on currently selected accent
  const preview = useMemo(
    () => ({
      primary: activeColorObj?.primary || appTheme.colors.primary,
      primaryLight: activeColorObj?.primaryLight || appTheme.colors.primaryLight,
      primaryDark: activeColorObj?.primaryDark || appTheme.colors.primaryDark,
      onPrimary: activeColorObj?.onPrimary || '#FFFFFF',
      background: activeColorObj?.background || appTheme.colors.background,
      surface: activeColorObj?.surface || appTheme.colors.surface,
      card: activeColorObj?.card || appTheme.colors.surfaceCard || appTheme.colors.surface,
      text: activeColorObj?.text || '#FFFFFF',
      secondaryText: activeColorObj?.secondaryText || '#CBD5E1',
      border: activeColorObj?.border || appTheme.colors.border,
    }),
    [activeColorObj, appTheme]
  );

  const handleSelectColorCard = (colorId) => {
    try {
      SoundManager.play('buttonTap');
    } catch (_) {}
    setSelectedColorId(colorId);
  };

  const handleApplyColor = async (colorIdToApply) => {
    try {
      SoundManager.play('buttonTap');
    } catch (_) {}
    const targetId = colorIdToApply || selectedColorId;
    setSelectedColorId(targetId);
    await setAppColor(targetId);

    setSaveToast('✓ App Accent Color Saved & Applied!');
    setTimeout(() => {
      setSaveToast(null);
      onBack?.();
    }, 650);
  };

  const isSelectedEquipped = activeColorObj?.id === appColor;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: preview.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={preview.surface} />
      <ScreenHeader
        title="App Accent Colors"
        onBack={onBack}
        overrideColors={{
          surface: preview.surface,
          border: preview.border,
          text: preview.text,
        }}
      />

      {/* Hero Live Preview Card */}
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: preview.surface,
            borderColor: preview.border,
          },
        ]}
      >
        <View style={styles.heroTopRow}>
          <View style={styles.heroTextCol}>
            <View style={styles.tagRow}>
              <View
                style={[
                  styles.activeTag,
                  {
                    backgroundColor: preview.primary + '26',
                    borderColor: preview.primary,
                  },
                ]}
              >
                <Text style={[styles.activeTagText, { color: preview.primaryLight }]}>
                  {isSelectedEquipped ? 'ACTIVE THEME' : 'LIVE PREVIEW'}
                </Text>
              </View>
              <Text style={[styles.categoryLabel, { color: preview.secondaryText }]}>
                {activeColorObj?.category?.toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.heroTitle, { color: preview.text }]} numberOfLines={1}>
              {activeColorObj?.name}
            </Text>
          </View>

          <View
            style={[
              styles.glowRing,
              {
                borderColor: preview.primary,
                backgroundColor: preview.primary + '22',
              },
            ]}
          >
            <View style={[styles.mainSwatch, { backgroundColor: preview.primary }]} />
          </View>
        </View>

        {/* Live UI Components Preview */}
        <View style={[styles.demoBox, { backgroundColor: preview.card, borderColor: preview.border }]}>
          <View style={styles.demoRow}>
            <View style={[styles.sampleBtn, { backgroundColor: preview.primary }]}>
              <Text style={[styles.sampleBtnText, { color: preview.onPrimary }]}>
                Play Now
              </Text>
            </View>

            <View
              style={[
                styles.sampleBadge,
                {
                  borderColor: preview.primary,
                  backgroundColor: preview.primary + '22',
                },
              ]}
            >
              <View style={[styles.sampleBadgeDot, { backgroundColor: preview.primaryLight }]} />
              <Text style={[styles.sampleBadgeText, { color: preview.primaryLight }]}>
                Active
              </Text>
            </View>

            <View style={styles.swatchMiniRow}>
              <View style={[styles.swatchMini, { backgroundColor: preview.primaryLight }]} />
              <View style={[styles.swatchMini, { backgroundColor: preview.primary }]} />
              <View style={[styles.swatchMini, { backgroundColor: preview.primaryDark }]} />
            </View>
          </View>
        </View>
      </View>

      {/* Save Toast Banner */}
      {saveToast && (
        <View style={[styles.toastContainer, { backgroundColor: preview.primary }]}>
          <Text style={[styles.toastText, { color: preview.onPrimary }]}>{saveToast}</Text>
        </View>
      )}

      {/* Segmented Category Tabs Bar */}
      <View
        style={[
          styles.tabsContainer,
          {
            backgroundColor: preview.surface,
            borderColor: preview.border,
          },
        ]}
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeTab === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.8}
              onPress={() => {
                try {
                  SoundManager.play('buttonTap');
                } catch (_) {}
                setActiveTab(cat.id);
              }}
              style={[
                styles.tabBtn,
                isActive && [styles.activeTabBtn, { backgroundColor: preview.primary }],
              ]}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  { color: isActive ? preview.onPrimary : preview.secondaryText },
                  isActive && styles.activeTabBtnText,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Color Cards Grid */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {filteredThemes.map((item) => {
            const isSelected = item.id === selectedColorId;
            const isAppliedInContext = item.id === appColor;
            const itemOnPrimary = item.onPrimary || '#FFFFFF';

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => handleSelectColorCard(item.id)}
                style={[
                  styles.colorCard,
                  {
                    backgroundColor: item.surface,
                    borderColor: isSelected ? item.primary : 'rgba(255, 255, 255, 0.1)',
                  },
                  isSelected && [styles.selectedCard, { shadowColor: item.primary }],
                ]}
              >
                {/* Mini Theme Bar Header Preview */}
                <View style={[styles.cardTopStrip, { backgroundColor: item.background }]}>
                  <View style={[styles.cardStripAccent, { backgroundColor: item.primary }]} />
                  {isAppliedInContext && (
                    <View style={[styles.activePillBadge, { backgroundColor: item.primary }]}>
                      <Text style={[styles.activePillBadgeText, { color: itemOnPrimary }]}>
                        IN USE
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardBody}>
                  {/* Color Swatch Circle */}
                  <View
                    style={[
                      styles.circleOuter,
                      {
                        borderColor: item.primary,
                        backgroundColor: item.primary + '20',
                      },
                    ]}
                  >
                    <View style={[styles.colorCircle, { backgroundColor: item.primary }]} />
                  </View>

                  {/* Name */}
                  <Text style={[styles.colorName, { color: item.text || '#FFFFFF' }]} numberOfLines={1}>
                    {item.name}
                  </Text>

                  {/* Shade Dots */}
                  <View style={styles.shadeRow}>
                    <View style={[styles.shadeDot, { backgroundColor: item.primaryLight }]} />
                    <View style={[styles.shadeDot, { backgroundColor: item.primary }]} />
                    <View style={[styles.shadeDot, { backgroundColor: item.primaryDark }]} />
                  </View>

                  {/* Selection / Apply Button */}
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => handleApplyColor(item.id)}
                    style={[
                      styles.selectPill,
                      isAppliedInContext
                        ? { backgroundColor: item.primary }
                        : isSelected
                          ? {
                              backgroundColor: item.primary + '28',
                              borderWidth: 1,
                              borderColor: item.primary,
                            }
                          : { backgroundColor: item.card || 'rgba(255,255,255,0.08)' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.selectPillText,
                        isAppliedInContext
                          ? { color: itemOnPrimary, fontWeight: '900' }
                          : isSelected
                            ? { color: item.primaryLight || item.primary, fontWeight: '800' }
                            : { color: item.secondaryText || '#CBD5E1' },
                      ]}
                    >
                      {isAppliedInContext ? '✓ Active' : isSelected ? 'Apply Now' : 'Preview'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Sticky Bottom Apply Bar */}
      <View
        style={[
          styles.bottomSaveBar,
          {
            backgroundColor: preview.surface,
            borderTopColor: preview.border,
          },
        ]}
      >
        <View style={styles.bottomBarTextCol}>
          <Text style={[styles.bottomSelectedLabel, { color: preview.secondaryText }]}>
            {isSelectedEquipped ? 'ACTIVE ACCENT' : 'SELECTED ACCENT'}
          </Text>
          <View style={styles.bottomSelectedRow}>
            <View style={[styles.bottomSwatchDot, { backgroundColor: preview.primary }]} />
            <Text style={[styles.bottomSelectedValue, { color: preview.text }]} numberOfLines={1}>
              {activeColorObj?.name}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handleApplyColor(selectedColorId)}
          style={[
            styles.saveApplyBtn,
            {
              backgroundColor: preview.primary,
              shadowColor: preview.primary,
            },
          ]}
        >
          <Text style={[styles.saveApplyBtnText, { color: preview.onPrimary }]}>
            {isSelectedEquipped ? '✓ Equipped' : 'Apply Color'}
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
  heroCard: {
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  activeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  activeTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  categoryLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  glowRing: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainSwatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  demoBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  demoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sampleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sampleBtnText: {
    fontSize: 12,
    fontWeight: '900',
  },
  sampleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  sampleBadgeDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  sampleBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  swatchMiniRow: {
    flexDirection: 'row',
    gap: 5,
  },
  swatchMini: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  toastContainer: {
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  toastText: {
    fontSize: 12.5,
    fontWeight: '900',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 4,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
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
  tabBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  activeTabBtnText: {
    fontWeight: '900',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
    justifyContent: 'space-between',
  },
  colorCard: {
    width: '48%',
    borderRadius: 18,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  selectedCard: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  cardTopStrip: {
    height: 26,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  cardStripAccent: {
    width: 28,
    height: 5,
    borderRadius: 3,
  },
  activePillBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  activePillBadgeText: {
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  cardBody: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    alignItems: 'center',
    gap: 6,
  },
  circleOuter: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  colorCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  colorName: {
    fontSize: 13.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  shadeRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 2,
  },
  shadeDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  selectPill: {
    width: '100%',
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  selectPillText: {
    fontSize: 11.5,
    fontWeight: '700',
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
    letterSpacing: 0.9,
  },
  bottomSelectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 3,
  },
  bottomSwatchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  bottomSelectedValue: {
    fontSize: 14.5,
    fontWeight: '800',
    flex: 1,
  },
  saveApplyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  saveApplyBtnText: {
    fontSize: 13.5,
    fontWeight: '900',
  },
});
