import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Cell } from '../types/game';
import SoldierIcon from './SoldierIcon';

interface GridCellProps {
  cell: Cell;
  isPendingTarget: boolean;
  isNeighbor?: boolean;
  justRevealed?: boolean;
  onPress?: () => void;
}

function getCellEmoji(cell: Cell): string {
  if (!cell.isRevealed) return '';
  if (cell.isDanger) return '💀';
  return '';
}

function getCellBg(cell: Cell, isPendingTarget: boolean, isNeighbor: boolean): string {
  if (cell.isCharacter) return '#1565C0';
  if (isPendingTarget) return '#F57F17';
  if (!cell.isRevealed) return '#37474F';
  if (cell.isDanger) return '#B71C1C';
  return '#1B5E20';
}

export default function GridCell({ cell, isPendingTarget, isNeighbor = false, justRevealed, onPress }: GridCellProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (cell.isCharacter) {
      scale.value = withSequence(
        withSpring(1.3, { damping: 4 }),
        withSpring(1.0, { damping: 8 })
      );
    }
  }, [cell.isCharacter]);

  useEffect(() => {
    if (justRevealed && cell.isRevealed && !cell.isCharacter) {
      opacity.value = withSequence(
        withTiming(0.2, { duration: 80 }),
        withTiming(1, { duration: 200 })
      );
    }
  }, [justRevealed, cell.isRevealed]);

  useEffect(() => {
    if (isPendingTarget) {
      scale.value = withSequence(
        withSpring(1.15, { damping: 5 }),
        withSpring(1.0, { damping: 10 })
      );
    }
  }, [isPendingTarget]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const bg = getCellBg(cell, isPendingTarget, isNeighbor);
  const emoji = getCellEmoji(cell);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={isNeighbor || isPendingTarget ? 0.6 : 1}
      style={styles.touchable}
    >
      <Animated.View
        style={[
          styles.cell,
          { backgroundColor: bg },
          isPendingTarget && styles.pendingBorder,
          animStyle,
        ]}
      >
        {cell.isCharacter ? (
          <SoldierIcon size={10} />
        ) : emoji ? (
          <Text style={styles.emoji}>{emoji}</Text>
        ) : null}
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    width: '100%',
    aspectRatio: 1,
  },
  cell: {
    width: '100%',
    aspectRatio: 1,
    borderWidth: 0.5,
    borderColor: '#263238',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBorder: {
    borderWidth: 1.5,
    borderColor: '#FFD600',
  },
  neighborBorder: {
    borderWidth: 1,
    borderColor: '#4FC3F7',
  },
  emoji: {
    fontSize: 8,
  },
  neighborDot: {
    position: 'absolute',
    color: '#4FC3F7',
    fontSize: 10,
    fontWeight: '900',
    opacity: 0.7,
  },
});
