import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ScoreEntry, Difficulty } from '../types/game';
import { getScores, clearScores } from '../utils/storage';
import { DIFFICULTY_CONFIG } from '../utils/gameLogic';

interface ScoresScreenProps {
  onBack: () => void;
}

const diffColor: Record<Difficulty, string> = {
  easy:   '#4CAF50',
  medium: '#FFC107',
  hard:   '#F44336',
};

export default function ScoresScreen({ onBack }: ScoresScreenProps) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);

  useEffect(() => {
    getScores().then(setScores);
  }, []);

  const handleClear = () => {
    Alert.alert('Skorları Sil', 'Tüm skorlar silinecek. Emin misin?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await clearScores();
          setScores([]);
        },
      },
    ]);
  };

  const renderItem = ({ item, index }: { item: ScoreEntry; index: number }) => {
    const cfg = DIFFICULTY_CONFIG[item.difficulty];
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
    return (
      <View style={styles.row}>
        <Text style={styles.medal}>{medal}</Text>
        <View style={styles.rowInfo}>
          <View style={styles.rowTop}>
            <Text style={styles.score}>{item.score}</Text>
            <View style={[styles.diffBadge, { borderColor: diffColor[item.difficulty] }]}>
              <Text style={[styles.diffText, { color: diffColor[item.difficulty] }]}>
                {cfg.emoji} {cfg.label}
              </Text>
            </View>
          </View>
          <Text style={styles.meta}>
            {item.moves} hareket · {item.date}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Geri</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🏆 En İyi Skorlar</Text>
        <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
          <Text style={styles.clearText}>Sil</Text>
        </TouchableOpacity>
      </View>

      {scores.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🎮</Text>
          <Text style={styles.emptyText}>Henüz skor yok.{'\n'}Oyna ve adını listeye yaz!</Text>
        </View>
      ) : (
        <FlatList
          data={scores}
          keyExtractor={(_, i) => String(i)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0D1B2A' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E3A5F',
  },
  backBtn: { paddingRight: 12 },
  backText: { color: '#4FC3F7', fontSize: 18, fontWeight: '600' },
  title: { flex: 1, color: '#ECEFF1', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  clearBtn: { paddingLeft: 12 },
  clearText: { color: '#EF5350', fontSize: 14 },
  list: { padding: 16, gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A2540',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  medal: { fontSize: 22, width: 36, textAlign: 'center' },
  rowInfo: { flex: 1 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  score: { color: '#FFD600', fontSize: 22, fontWeight: '900' },
  diffBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  diffText: { fontSize: 11, fontWeight: '700' },
  meta: { color: '#546E7A', fontSize: 11 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyEmoji: { fontSize: 52 },
  emptyText: { color: '#546E7A', fontSize: 15, textAlign: 'center', lineHeight: 24 },
});
