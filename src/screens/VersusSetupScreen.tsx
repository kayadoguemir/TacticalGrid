import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Difficulty } from '../types/game';
import { DIFFICULTY_CONFIG } from '../utils/gameLogic';
import { hapticMedium } from '../utils/haptics';
import TacticalLogo from '../components/TacticalLogo';

interface VersusSetupScreenProps {
  difficulty: Difficulty;
  onStart: (p1: string, p2: string) => void;
  onBack: () => void;
}

export default function VersusSetupScreen({ difficulty, onStart, onBack }: VersusSetupScreenProps) {
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [error, setError] = useState('');
  const cfg = DIFFICULTY_CONFIG[difficulty];

  const btnScale = useSharedValue(1);
  const btnStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  const handleStart = () => {
    const name1 = p1.trim() || 'Oyuncu 1';
    const name2 = p2.trim() || 'Oyuncu 2';
    if (name1 === name2) {
      setError('İki oyuncu farklı isme sahip olmalı!');
      return;
    }
    hapticMedium();
    btnScale.value = withSpring(0.95, {}, () => {
      btnScale.value = withSpring(1);
    });
    onStart(name1, name2);
  };

  const diffColors: Record<Difficulty, string> = {
    easy: '#2E7D32',
    medium: '#F9A825',
    hard: '#C62828',
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>‹ Geri</Text>
        </TouchableOpacity>

        <View style={styles.center}>
          <TacticalLogo size="small" />

          <View style={styles.diffBadge}>
            <Text style={[styles.diffText, { color: diffColors[difficulty] }]}>
              {cfg.emoji} {cfg.label} · {cfg.dangerCount} tehlike · {cfg.hints} ipucu
            </Text>
          </View>

          <Text style={styles.title}>⚔️ 2 Oyunculu Mod</Text>
          <Text style={styles.subtitle}>
            Her oyuncu sırayla aynı gridi oynayacak.{'\n'}
            En yüksek skor kazanır!
          </Text>

          {/* Player inputs */}
          <View style={styles.inputSection}>
            <View style={styles.playerInput}>
              <View style={[styles.playerBadge, { backgroundColor: '#1565C0' }]}>
                <Text style={styles.playerBadgeText}>1</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Oyuncu 1 adı"
                placeholderTextColor="#37474F"
                value={p1}
                onChangeText={(t) => { setP1(t); setError(''); }}
                maxLength={16}
                returnKeyType="next"
              />
            </View>

            <View style={styles.vsRow}>
              <View style={styles.vsLine} />
              <Text style={styles.vsText}>VS</Text>
              <View style={styles.vsLine} />
            </View>

            <View style={styles.playerInput}>
              <View style={[styles.playerBadge, { backgroundColor: '#E65100' }]}>
                <Text style={styles.playerBadgeText}>2</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Oyuncu 2 adı"
                placeholderTextColor="#37474F"
                value={p2}
                onChangeText={(t) => { setP2(t); setError(''); }}
                maxLength={16}
                returnKeyType="done"
                onSubmitEditing={handleStart}
              />
            </View>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Animated.View style={btnStyle}>
            <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.8}>
              <Text style={styles.startBtnText}>⚔️ Oyunu Başlat</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.infoCard}>
            <Text style={styles.infoText}>
              🎮 Oyuncu 1 oynayacak, bitince telefonu Oyuncu 2'ye ver{'\n'}
              📊 Sonunda skorlar karşılaştırılacak
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080F17' },
  kav: { flex: 1 },
  backBtn: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  backText: { color: '#4FC3F7', fontSize: 17, fontWeight: '600' },
  center: { flex: 1, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },

  diffBadge: {
    backgroundColor: '#0A1520',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  diffText: { fontSize: 12, fontWeight: '700', letterSpacing: 1 },

  title: { color: '#ECEFF1', fontSize: 22, fontWeight: '900', letterSpacing: 1 },
  subtitle: { color: '#546E7A', fontSize: 13, textAlign: 'center', lineHeight: 20 },

  inputSection: { width: '100%', gap: 8 },
  playerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1B2A',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderRadius: 12,
    overflow: 'hidden',
  },
  playerBadge: {
    width: 44,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerBadgeText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  input: {
    flex: 1,
    color: '#ECEFF1',
    fontSize: 15,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },

  vsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8 },
  vsLine: { flex: 1, height: 1, backgroundColor: '#1E3A5F' },
  vsText: { color: '#546E7A', fontSize: 13, fontWeight: '900', letterSpacing: 2 },

  error: { color: '#EF5350', fontSize: 12, fontWeight: '600' },

  startBtn: {
    backgroundColor: '#E65100',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FF6D00',
  },
  startBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900', letterSpacing: 1 },

  infoCard: {
    backgroundColor: '#0A1520',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderRadius: 12,
    padding: 14,
    width: '100%',
  },
  infoText: { color: '#546E7A', fontSize: 12, textAlign: 'center', lineHeight: 20 },
});
