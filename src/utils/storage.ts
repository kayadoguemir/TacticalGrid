import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScoreEntry } from '../types/game';

const SCORES_KEY = 'tacticalgrid_scores';
const MAX_ENTRIES = 10;

export async function saveScore(entry: ScoreEntry): Promise<void> {
  try {
    const existing = await getScores();
    const updated = [entry, ...existing]
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_ENTRIES);
    await AsyncStorage.setItem(SCORES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Score save failed:', e);
  }
}

export async function getScores(): Promise<ScoreEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(SCORES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function clearScores(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SCORES_KEY);
  } catch (e) {
    console.warn('Score clear failed:', e);
  }
}
