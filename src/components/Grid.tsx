import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Cell } from '../types/game';
import GridCell from './GridCell';

interface GridProps {
  grid: Cell[][];
  pendingTarget: { row: number; col: number } | null;
  characterPos: { row: number; col: number };
  lastMovedPos?: { row: number; col: number } | null;
  phase: 'predict' | 'move' | 'gameover' | 'win';
  onCellPress?: (row: number, col: number) => void;
}

export default function Grid({
  grid,
  pendingTarget,
  characterPos,
  lastMovedPos,
  phase,
  onCellPress,
}: GridProps) {
  return (
    <View style={styles.grid}>
      {grid.map((row, rIdx) => (
        <View key={rIdx} style={styles.row}>
          {row.map((cell, cIdx) => {
            const isPending =
              pendingTarget?.row === rIdx && pendingTarget?.col === cIdx;
            const justRevealed =
              lastMovedPos?.row === rIdx && lastMovedPos?.col === cIdx;
            const neighbor =
              phase === 'move' &&
              !(rIdx === characterPos.row && cIdx === characterPos.col);

            return (
              <View key={cIdx} style={styles.cellWrapper}>
                <GridCell
                  cell={cell}
                  isPendingTarget={isPending}
                  isNeighbor={neighbor}
                  justRevealed={justRevealed}
                  onPress={
                    neighbor && onCellPress
                      ? () => onCellPress(rIdx, cIdx)
                      : undefined
                  }
                />
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    width: '100%',
    aspectRatio: 1,
    borderWidth: 1,
    borderColor: '#102027',
    backgroundColor: '#102027',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  cellWrapper: {
    flex: 1,
  },
});
