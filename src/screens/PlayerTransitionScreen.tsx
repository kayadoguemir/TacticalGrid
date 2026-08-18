import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';
import { hapticHeavy } from '../utils/haptics';

interface PlayerTransitionScreenProps {
  nextPlayer: string;
  playerIndex: number; // 0 or 1
  onReady: () => void;
}

export default function PlayerTransitionScreen({
  nextPlayer,
  playerIndex,
  onReady,
}: PlayerTransitionScreenProps) {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const btnOpacity = useSharedValue(0);

  const playerColor = playerIndex === 0 ? '#2196F3' : '#FF6D00';

  useEffect(() => {
    hapticHeavy();
    opacity.value = withTiming(1, { duration: 400 });
    scale.value = withSpring(1, { damping: 8 });
    btnOpacity.value = withDelay(800, withTiming(1, { duration: 500 }));
  }, []);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const btnStyle = useAnimatedStyle(() => ({ opacity: btnOpacity.value }));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.center}>
        <Animated.View style={[styles.card, { borderColor: playerColor }, cardStyle]}>
          <View style={[styles.badge, { backgroundColor: playerColor }]}>
            <Text style={styles.badgeText}>OYUNCU {playerIndex + 1}</Text>
          </View>

          <Text style={styles.cover}>🙈</Text>
          <Text style={styles.coverText}>Ekranı Koru!</Text>

          <Text style={styles.playerName}>{nextPlayer}</Text>
          <Text style={styles.subtitle}>
            Hazır olduğunda butona bas ve oynamaya başla.{'\n'}
            Diğer oyuncu ekrana bakmamalı!
          </Text>

          <Animated.View style={btnStyle}>
            <TouchableOpacity
              style={[styles.readyBtn, { backgroundColor: playerColor }]}
              onPress={onReady}
              activeOpacity={0.8}
            >
              <Text style={styles.readyBtnText}>🎮 Hazırım, Başla!</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080F17' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: {
    width: '100%',
    backgroundColor: '#0D1B2A',
    borderRadius: 20,
    borderWidth: 2,
    padding: 28,
    alignItems: 'center',
    gap: 16,
  },
  badge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900', letterSpacing: 2 },
  cover: { fontSize: 56 },
  coverText: { color: '#EF5350', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  playerName: { color: '#ECEFF1', fontSize: 28, fontWeight: '900' },
  subtitle: { color: '#546E7A', fontSize: 13, textAlign: 'center', lineHeight: 20 },
  readyBtn: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  readyBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
});
