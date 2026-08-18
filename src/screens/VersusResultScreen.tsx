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
  withSpring,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { PlayerResult } from '../types/game';
import { hapticSuccess, hapticHeavy } from '../utils/haptics';

interface VersusResultScreenProps {
  results: [PlayerResult, PlayerResult];
  onPlayAgain: () => void;
  onMenu: () => void;
}

export default function VersusResultScreen({ results, onPlayAgain, onMenu }: VersusResultScreenProps) {
  const [p1, p2] = results;
  const isDraw = p1.score === p2.score;
  const winnerIdx = p1.score >= p2.score ? 0 : 1;
  const winner = results[winnerIdx];
  const loser = results[1 - winnerIdx];

  const trophyScale = useSharedValue(0);
  const p1CardSlide = useSharedValue(-60);
  const p2CardSlide = useSharedValue(60);
  const cardsOpacity = useSharedValue(0);
  const btnsOpacity = useSharedValue(0);
  const glowPulse = useSharedValue(0.5);

  useEffect(() => {
    if (isDraw) {
      hapticSuccess();
    } else {
      hapticHeavy();
    }

    trophyScale.value = withDelay(200, withSpring(1, { damping: 6 }));
    cardsOpacity.value = withDelay(400, withTiming(1, { duration: 500 }));
    p1CardSlide.value = withDelay(400, withSpring(0, { damping: 10 }));
    p2CardSlide.value = withDelay(550, withSpring(0, { damping: 10 }));
    btnsOpacity.value = withDelay(900, withTiming(1, { duration: 400 }));
    glowPulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 900 }), withTiming(0.4, { duration: 900 })),
      -1,
      true
    );
  }, []);

  const trophyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: trophyScale.value }],
  }));
  const p1Style = useAnimatedStyle(() => ({
    opacity: cardsOpacity.value,
    transform: [{ translateX: p1CardSlide.value }],
  }));
  const p2Style = useAnimatedStyle(() => ({
    opacity: cardsOpacity.value,
    transform: [{ translateX: p2CardSlide.value }],
  }));
  const btnsStyle = useAnimatedStyle(() => ({ opacity: btnsOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowPulse.value }));

  const renderPlayerCard = (
    player: PlayerResult,
    index: number,
    isWinner: boolean,
    animStyle: any
  ) => {
    const color = index === 0 ? '#2196F3' : '#FF6D00';
    const survived = player.survived;
    return (
      <Animated.View
        style={[
          styles.playerCard,
          { borderColor: isWinner && !isDraw ? '#FFD600' : color },
          isWinner && !isDraw && styles.winnerCard,
          animStyle,
        ]}
      >
        {isWinner && !isDraw && (
          <Animated.Text style={[styles.winnerBanner, glowStyle]}>👑 KAZANAN</Animated.Text>
        )}
        <View style={[styles.playerBadge, { backgroundColor: color }]}>
          <Text style={styles.playerBadgeText}>P{index + 1}</Text>
        </View>
        <Text style={styles.playerName}>{player.name}</Text>
        <Text style={styles.playerScore}>{player.score}</Text>
        <Text style={styles.playerScoreLabel}>PUAN</Text>
        <View style={styles.playerStats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{player.moves}</Text>
            <Text style={styles.statLabel}>Hareket</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: survived ? '#69F0AE' : '#FF5252' }]}>
              {survived ? '✅' : '💀'}
            </Text>
            <Text style={styles.statLabel}>{survived ? 'Hayatta' : 'Öldü'}</Text>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Trophy */}
        <Animated.View style={[styles.trophySection, trophyStyle]}>
          <Text style={styles.trophyEmoji}>{isDraw ? '🤝' : '🏆'}</Text>
          <Text style={styles.resultTitle}>
            {isDraw ? 'BERABERE!' : `${winner.name} KAZANDI!`}
          </Text>
          {!isDraw && (
            <Text style={styles.scoreDiff}>
              Fark: {Math.abs(p1.score - p2.score)} puan
            </Text>
          )}
        </Animated.View>

        {/* Player cards */}
        <View style={styles.cardsRow}>
          {renderPlayerCard(p1, 0, winnerIdx === 0, p1Style)}
          {renderPlayerCard(p2, 1, winnerIdx === 1, p2Style)}
        </View>

        {/* Stats comparison */}
        <Animated.View style={[styles.compCard, btnsStyle]}>
          <Text style={styles.compTitle}>📊 KARŞILAŞTIRMA</Text>
          {[
            { label: 'Skor', v1: p1.score, v2: p2.score, higherBetter: true },
            { label: 'Hareket', v1: p1.moves, v2: p2.moves, higherBetter: false },
          ].map((row) => {
            const p1Better = row.higherBetter ? row.v1 >= row.v2 : row.v1 <= row.v2;
            const p2Better = row.higherBetter ? row.v2 >= row.v1 : row.v2 <= row.v1;
            return (
              <View key={row.label} style={styles.compRow}>
                <Text style={[styles.compVal, p1Better && styles.compWinner]}>{row.v1}</Text>
                <Text style={styles.compLabel}>{row.label}</Text>
                <Text style={[styles.compVal, p2Better && styles.compWinner]}>{row.v2}</Text>
              </View>
            );
          })}
        </Animated.View>

        {/* Buttons */}
        <Animated.View style={[styles.btns, btnsStyle]}>
          <TouchableOpacity style={styles.playAgainBtn} onPress={onPlayAgain} activeOpacity={0.8}>
            <Text style={styles.playAgainText}>🔄 Tekrar Oyna</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuBtn} onPress={onMenu} activeOpacity={0.8}>
            <Text style={styles.menuBtnText}>⚔️ Ana Menü</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080F17' },
  scroll: { padding: 20, gap: 16, alignItems: 'center' },

  trophySection: { alignItems: 'center', gap: 6, paddingTop: 12 },
  trophyEmoji: { fontSize: 64 },
  resultTitle: { color: '#FFD600', fontSize: 24, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },
  scoreDiff: { color: '#546E7A', fontSize: 13 },

  cardsRow: { flexDirection: 'row', gap: 12, width: '100%' },
  playerCard: {
    flex: 1,
    backgroundColor: '#0D1B2A',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    gap: 6,
  },
  winnerCard: { backgroundColor: '#13200A' },
  winnerBanner: { color: '#FFD600', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  playerBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerBadgeText: { color: '#FFF', fontSize: 14, fontWeight: '900' },
  playerName: { color: '#ECEFF1', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  playerScore: { color: '#FFD600', fontSize: 32, fontWeight: '900' },
  playerScoreLabel: { color: '#546E7A', fontSize: 9, letterSpacing: 2, fontWeight: '700' },
  playerStats: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  stat: { alignItems: 'center', gap: 2 },
  statValue: { color: '#ECEFF1', fontSize: 16, fontWeight: '700' },
  statLabel: { color: '#546E7A', fontSize: 9, letterSpacing: 1 },
  statDivider: { width: 1, height: 24, backgroundColor: '#1E3A5F' },

  compCard: {
    width: '100%',
    backgroundColor: '#0A1520',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  compTitle: { color: '#4FC3F7', fontSize: 11, fontWeight: '700', letterSpacing: 2, textAlign: 'center' },
  compRow: { flexDirection: 'row', alignItems: 'center' },
  compVal: { flex: 1, color: '#546E7A', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  compWinner: { color: '#FFD600' },
  compLabel: { color: '#37474F', fontSize: 11, letterSpacing: 1, width: 70, textAlign: 'center' },

  btns: { width: '100%', gap: 10 },
  playAgainBtn: {
    backgroundColor: '#E65100',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF6D00',
  },
  playAgainText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
  menuBtn: {
    backgroundColor: '#0D1B2A',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  menuBtnText: { color: '#90CAF9', fontSize: 15, fontWeight: '700' },
});
