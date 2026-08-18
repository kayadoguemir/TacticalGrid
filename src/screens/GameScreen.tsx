import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { StatusBar } from 'expo-status-bar';

import Grid from '../components/Grid';
import PredictionButtons from '../components/PredictionButtons';
import ScoreFlash from '../components/ScoreFlash';

import {
  createInitialState,
  applyPrediction,
  useHint,
  WIN_SCORE,
  CORRECT_POINTS,
  WRONG_PENALTY,
  DIFFICULTY_CONFIG,
} from '../utils/gameLogic';
import { saveScore } from '../utils/storage';
import { hapticSuccess, hapticError, hapticHeavy } from '../utils/haptics';
import { GameState, Difficulty, PlayerResult } from '../types/game';

interface GameScreenProps {
  difficulty: Difficulty;
  playerName?: string;
  playerIndex?: number; // 0=blue, 1=orange
  onMenu: () => void;
  onScores?: () => void;
  onGameEnd?: (result: PlayerResult) => void; // versus mode
}

export default function GameScreen({
  difficulty,
  playerName,
  playerIndex = 0,
  onMenu,
  onScores,
  onGameEnd,
}: GameScreenProps) {
  const isVersus = !!onGameEnd;
  const playerColor = playerIndex === 0 ? '#2196F3' : '#FF6D00';

  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState(difficulty)
  );
  const [lastMovedPos, setLastMovedPos] = useState<{ row: number; col: number } | null>(null);
  const [flashTrigger, setFlashTrigger] = useState(0);
  const [flashValue, setFlashValue] = useState(0);
  const scoreSaved = useRef(false);

  const msgOpacity = useSharedValue(1);
  const screenFlash = useSharedValue(0);

  useEffect(() => {
    if ((gameState.phase === 'gameover' || gameState.phase === 'win') && !scoreSaved.current) {
      scoreSaved.current = true;
      if (!isVersus) {
        saveScore({
          score: gameState.score,
          difficulty,
          date: new Date().toLocaleDateString('tr-TR'),
          moves: gameState.moveCount,
          playerName: playerName,
          mode: 'solo',
        });
      }
    }
  }, [gameState.phase]);

  const triggerMsg = () => {
    msgOpacity.value = 0;
    msgOpacity.value = withTiming(1, { duration: 280 });
  };

  const triggerFlash = (positive: boolean) => {
    screenFlash.value = withSequence(
      withTiming(positive ? 0.12 : 0.22, { duration: 60 }),
      withTiming(0, { duration: 350 })
    );
  };

  const handleCellPress = useCallback(
    (row: number, col: number) => {
      if (gameState.phase !== 'move') return;
      if (row === gameState.characterPos.row && col === gameState.characterPos.col) return;
      setGameState((prev) => ({
        ...prev,
        phase: 'predict',
        pendingDirection: null,
        pendingTarget: { row, col },
        message: 'Bu karede ne olacak?',
        lastResult: null,
      }));
      triggerMsg();
    },
    [gameState.phase, gameState.characterPos]
  );

  const handlePredict = useCallback(
    (prediction: 'survive' | 'die') => {
      if (gameState.phase !== 'predict') return;
      const newState = applyPrediction(gameState, prediction);

      const delta = newState.lastResult === 'correct' ? CORRECT_POINTS : WRONG_PENALTY;
      setFlashValue(delta);
      setFlashTrigger((t) => t + 1);

      if (newState.phase === 'gameover') {
        hapticHeavy();
        triggerFlash(false);
      } else if (newState.lastResult === 'correct') {
        hapticSuccess();
        triggerFlash(true);
      } else {
        hapticError();
        triggerFlash(false);
      }

      setLastMovedPos(newState.characterPos);
      setGameState(newState);
      triggerMsg();
    },
    [gameState]
  );

  const handleHint = useCallback(() => {
    if (gameState.phase !== 'predict') return;
    setGameState((prev) => useHint(prev));
  }, [gameState]);

  const handleRestart = useCallback(() => {
    scoreSaved.current = false;
    setGameState(createInitialState(difficulty));
    setLastMovedPos(null);
    setFlashTrigger(0);
  }, [difficulty]);

  const handleVersusFinish = useCallback(() => {
    if (!onGameEnd) return;
    onGameEnd({
      name: playerName || `Oyuncu ${playerIndex + 1}`,
      score: gameState.score,
      moves: gameState.moveCount,
      survived: gameState.phase === 'win',
    });
  }, [gameState, onGameEnd, playerName, playerIndex]);

  const isGameOver = gameState.phase === 'gameover' || gameState.phase === 'win';
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const progressPct = Math.min(gameState.score / WIN_SCORE, 1);

  const scoreColor =
    gameState.lastResult === 'correct'
      ? '#69F0AE'
      : gameState.lastResult === 'wrong'
      ? '#FF5252'
      : '#ECEFF1';

  const msgStyle = useAnimatedStyle(() => ({ opacity: msgOpacity.value }));
  const flashOverlayStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: screenFlash.value > 0.18 ? '#FF1744' : '#00E676',
    opacity: screenFlash.value,
    zIndex: 998,
  }));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <Animated.View style={flashOverlayStyle} pointerEvents="none" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onMenu} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>‹ Menü</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          {isVersus && playerName ? (
            <View style={[styles.playerChip, { borderColor: playerColor }]}>
              <View style={[styles.playerDot, { backgroundColor: playerColor }]} />
              <Text style={[styles.playerChipText, { color: playerColor }]}>{playerName}</Text>
            </View>
          ) : (
            <Text style={styles.diffChip}>{cfg.emoji} {cfg.label}</Text>
          )}
        </View>

        {onScores && !isVersus && (
          <TouchableOpacity onPress={onScores} style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>🏆</Text>
          </TouchableOpacity>
        )}
        {isVersus && (
          <View style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>{cfg.emoji}</Text>
          </View>
        )}
      </View>

      {/* Score bar */}
      <View style={styles.scoreBar}>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabelText}>SKOR</Text>
          <Text style={[styles.scoreNum, { color: scoreColor }]}>{gameState.score}</Text>
        </View>
        <View style={styles.progressWrap}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPct * 100}%`, backgroundColor: playerColor },
              ]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabelText}>0</Text>
            <Text style={styles.progressLabelText}>{WIN_SCORE}</Text>
          </View>
        </View>
        <View style={styles.moveBox}>
          <Text style={styles.scoreLabelText}>HAMLE</Text>
          <Text style={styles.scoreNum}>{gameState.moveCount}</Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {[
          { color: '#1565C0', label: 'Karakter' },
          { color: '#37474F', label: 'Bilinmiyor' },
          { color: '#1B5E20', label: 'Güvenli' },
          { color: '#B71C1C', label: 'Tehlike' },
          { color: '#F57F17', label: 'Hedef' },
        ].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </View>

      {/* Grid */}
      <View style={styles.gridWrap}>
        <Grid grid={gameState.grid} pendingTarget={gameState.pendingTarget} characterPos={gameState.characterPos} lastMovedPos={lastMovedPos} phase={gameState.phase} onCellPress={handleCellPress} />
        <ScoreFlash value={flashValue} trigger={flashTrigger} />
      </View>

      {/* Message */}
      <Animated.View style={[styles.msgBox, msgStyle]}>
        <Text style={[styles.msgText, { color: scoreColor }]}>{gameState.message}</Text>
      </Animated.View>

      {/* Controls */}
      <View style={styles.controls}>
        {isGameOver ? (
          <View style={styles.gameOverBox}>
            <Text style={styles.gameOverTitle}>
              {gameState.phase === 'win' ? '🏆 Kazandın!' : '💀 Oyun Bitti'}
            </Text>
            {isVersus ? (
              <TouchableOpacity style={[styles.bigBtn, { backgroundColor: playerColor }]} onPress={handleVersusFinish} activeOpacity={0.8}>
                <Text style={styles.bigBtnText}>
                  {playerIndex === 0 ? '👤 Oyuncu 2\'ye Geç →' : '📊 Sonuçları Gör'}
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity style={styles.bigBtn} onPress={handleRestart} activeOpacity={0.8}>
                  <Text style={styles.bigBtnText}>🔄 Tekrar Oyna</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.smallBtn} onPress={onMenu} activeOpacity={0.8}>
                  <Text style={styles.smallBtnText}>⚔️ Ana Menü</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        ) : gameState.phase === 'predict' ? (
          <PredictionButtons onPredict={handlePredict} hintsLeft={gameState.hintsLeft} onHint={handleHint} />
        ) : (
          <View style={styles.tapHintWrap}>
            <Text style={styles.tapHint}>📍 Gitmek istediğin kareye dokun</Text>
          </View>
        )}
      </View>

      {!isGameOver && (
        <Text style={styles.bottomHint}>
          +{CORRECT_POINTS} doğru · {WRONG_PENALTY} yanlış · {cfg.dangerCount} tehlike
        </Text>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080F17', paddingHorizontal: 10 },

  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, marginBottom: 2 },
  headerBtn: { paddingHorizontal: 4, paddingVertical: 4, minWidth: 48 },
  headerBtnText: { color: '#4FC3F7', fontSize: 15, fontWeight: '600' },
  headerCenter: { flex: 1, alignItems: 'center' },
  playerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    gap: 6,
  },
  playerDot: { width: 8, height: 8, borderRadius: 4 },
  playerChipText: { fontSize: 13, fontWeight: '700' },
  diffChip: { color: '#80DEEA', fontSize: 13, fontWeight: '700', letterSpacing: 1 },

  scoreBar: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  scoreBox: { alignItems: 'center', minWidth: 50 },
  moveBox: { alignItems: 'center', minWidth: 50 },
  scoreLabelText: { color: '#37474F', fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  scoreNum: { color: '#ECEFF1', fontSize: 20, fontWeight: '900' },
  progressWrap: { flex: 1, gap: 3 },
  progressTrack: { height: 7, backgroundColor: '#1E3A5F', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressLabelText: { color: '#263238', fontSize: 8 },

  legend: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 5, flexWrap: 'wrap', gap: 2 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  legendDot: { width: 8, height: 8, borderRadius: 2 },
  legendText: { color: '#37474F', fontSize: 8 },

  gridWrap: { width: '100%', position: 'relative' },

  msgBox: { minHeight: 30, justifyContent: 'center', alignItems: 'center', marginVertical: 5, paddingHorizontal: 8 },
  msgText: { fontSize: 13, fontWeight: '700', textAlign: 'center' },

  controls: { alignItems: 'center', marginTop: 2 },
  tapHintWrap: { paddingVertical: 12, alignItems: 'center' },
  tapHint: { color: '#546E7A', fontSize: 13, fontWeight: '600', letterSpacing: 0.5 },

  gameOverBox: { alignItems: 'center', gap: 10 },
  gameOverTitle: { color: '#FFD600', fontSize: 20, fontWeight: '900' },
  bigBtn: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  bigBtnText: { color: '#FFF', fontSize: 15, fontWeight: '900' },
  smallBtn: {
    backgroundColor: '#0D1B2A',
    paddingHorizontal: 28,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  smallBtnText: { color: '#90CAF9', fontSize: 13, fontWeight: '700' },

  bottomHint: { color: '#1E3A5F', fontSize: 9, textAlign: 'center', marginTop: 4, marginBottom: 2 },
});
