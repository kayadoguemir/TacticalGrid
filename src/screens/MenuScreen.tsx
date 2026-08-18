import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { Difficulty } from '../types/game';
import { DIFFICULTY_CONFIG } from '../utils/gameLogic';
import { hapticLight, hapticMedium } from '../utils/haptics';
import TacticalLogo from '../components/TacticalLogo';

interface MenuScreenProps {
  onStartSolo: (difficulty: Difficulty) => void;
  onStartVersus: (difficulty: Difficulty) => void;
  onScores: () => void;
}

const DIFF_ORDER: Difficulty[] = ['easy', 'medium', 'hard'];

export default function MenuScreen({ onStartSolo, onStartVersus, onScores }: MenuScreenProps) {
  const fadeIn = useSharedValue(0);
  const slideUp = useSharedValue(40);
  const btnsFade = useSharedValue(0);
  const scanPulse = useSharedValue(0.3);

  useEffect(() => {
    fadeIn.value = withTiming(1, { duration: 700 });
    slideUp.value = withSpring(0, { damping: 12 });
    btnsFade.value = withDelay(400, withTiming(1, { duration: 600 }));
    scanPulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1400 }), withTiming(0.3, { duration: 1400 })),
      -1,
      true
    );
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: fadeIn.value,
    transform: [{ translateY: slideUp.value }],
  }));

  const btnsStyle = useAnimatedStyle(() => ({ opacity: btnsFade.value }));
  const scanStyle = useAnimatedStyle(() => ({ opacity: scanPulse.value }));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      {/* Background grid pattern */}
      <View style={styles.bgPattern} pointerEvents="none">
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={i} style={styles.bgRow}>
            {Array.from({ length: 8 }).map((_, j) => (
              <Animated.View
                key={j}
                style={[
                  styles.bgCell,
                  (i + j) % 5 === 0 && styles.bgCellDanger,
                  (i + j) % 7 === 0 && styles.bgCellSafe,
                  scanStyle,
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <Animated.View style={[styles.logoSection, headerStyle]}>
          <TacticalLogo size="large" />
          <Animated.Text style={[styles.tagline, scanStyle]}>
            TAHMİN ET · HAYATTA KAL · KAZAN
          </Animated.Text>
        </Animated.View>

        <Animated.View style={btnsStyle}>
          {/* Mode selector */}
          <View style={styles.modeSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionLine} />
              <Text style={styles.sectionLabel}>OYUN MODU</Text>
              <View style={styles.sectionLine} />
            </View>

            {/* Difficulty rows */}
            {DIFF_ORDER.map((diff) => {
              const cfg = DIFFICULTY_CONFIG[diff];
              return (
                <View key={diff} style={styles.diffRow}>
                  <View style={[styles.diffTag, styles[`${diff}Tag`]]}>
                    <Text style={styles.diffTagEmoji}>{cfg.emoji}</Text>
                    <View>
                      <Text style={styles.diffTagLabel}>{cfg.label}</Text>
                      <Text style={styles.diffTagDesc}>{cfg.dangerCount} tehlike</Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.modeBtn, styles.soloBtnColor]}
                    onPress={() => { hapticLight(); onStartSolo(diff); }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.modeBtnIcon}>👤</Text>
                    <Text style={styles.modeBtnText}>Solo</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modeBtn, styles.versusBtnColor]}
                    onPress={() => { hapticMedium(); onStartVersus(diff); }}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.modeBtnIcon}>⚔️</Text>
                    <Text style={styles.modeBtnText}>2P</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {/* Scores button */}
          <TouchableOpacity
            style={styles.scoresBtn}
            onPress={() => { hapticLight(); onScores(); }}
            activeOpacity={0.75}
          >
            <Text style={styles.scoresBtnIcon}>🏆</Text>
            <Text style={styles.scoresBtnText}>En Yüksek Skorlar</Text>
            <Text style={styles.scoresBtnArrow}>›</Text>
          </TouchableOpacity>

          {/* Rules */}
          <View style={styles.rulesCard}>
            <Text style={styles.rulesTitle}>📋 KURALLAR</Text>
            <View style={styles.rulesList}>
              {[
                { icon: '🎮', text: 'Karakterini yön tuşlarıyla hareket ettir' },
                { icon: '🎯', text: 'Hareket etmeden önce tahmin yap' },
                { icon: '✅', text: 'Doğru tahmin +100 puan' },
                { icon: '❌', text: 'Yanlış tahmin -50 puan' },
                { icon: '💀', text: 'Tehlikeli kareye girersen oyun biter' },
                { icon: '🏆', text: '1000 puana ulaşan kazanır' },
              ].map((rule, i) => (
                <View key={i} style={styles.ruleItem}>
                  <Text style={styles.ruleIcon}>{rule.icon}</Text>
                  <Text style={styles.ruleText}>{rule.text}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080F17' },

  bgPattern: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.06,
  },
  bgRow: { flexDirection: 'row', flex: 1 },
  bgCell: { flex: 1, margin: 1, backgroundColor: '#37474F', borderRadius: 2 },
  bgCellDanger: { backgroundColor: '#B71C1C' },
  bgCellSafe: { backgroundColor: '#1B5E20' },

  scroll: { paddingHorizontal: 20, paddingBottom: 32 },

  logoSection: { alignItems: 'center', paddingTop: 32, paddingBottom: 20 },
  tagline: {
    color: '#546E7A',
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 14,
    fontWeight: '700',
  },

  modeSection: { marginBottom: 16 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  sectionLine: { flex: 1, height: 1, backgroundColor: '#1E3A5F' },
  sectionLabel: {
    color: '#4FC3F7',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },

  diffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  diffTag: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  easyTag:   { backgroundColor: '#0A1F0A', borderColor: '#2E7D32' },
  mediumTag: { backgroundColor: '#1A1400', borderColor: '#F9A825' },
  hardTag:   { backgroundColor: '#1A0000', borderColor: '#C62828' },
  diffTagEmoji: { fontSize: 20 },
  diffTagLabel: { color: '#ECEFF1', fontSize: 13, fontWeight: '700' },
  diffTagDesc:  { color: '#546E7A', fontSize: 10, marginTop: 1 },

  modeBtn: {
    width: 62,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    gap: 2,
  },
  soloBtnColor:   { backgroundColor: '#0D2137', borderColor: '#1565C0' },
  versusBtnColor: { backgroundColor: '#1A0D00', borderColor: '#E65100' },
  modeBtnIcon: { fontSize: 16 },
  modeBtnText: { color: '#ECEFF1', fontSize: 11, fontWeight: '700' },

  scoresBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1B2A',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    gap: 10,
  },
  scoresBtnIcon:  { fontSize: 20 },
  scoresBtnText:  { flex: 1, color: '#90CAF9', fontSize: 15, fontWeight: '700' },
  scoresBtnArrow: { color: '#546E7A', fontSize: 20 },

  rulesCard: {
    backgroundColor: '#0A1520',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderRadius: 14,
    padding: 16,
  },
  rulesTitle: {
    color: '#4FC3F7',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
    textAlign: 'center',
  },
  rulesList: { gap: 8 },
  ruleItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  ruleIcon: { fontSize: 16, width: 24 },
  ruleText: { color: '#78909C', fontSize: 12, flex: 1 },
});
