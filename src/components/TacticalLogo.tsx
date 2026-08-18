import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  withDelay,
} from 'react-native-reanimated';

interface TacticalLogoProps {
  size?: 'small' | 'large';
}

// Mini 4x4 grid preview for the logo
const GRID_COLORS = [
  ['#1B5E20', '#37474F', '#37474F', '#B71C1C'],
  ['#37474F', '#1565C0', '#37474F', '#37474F'],
  ['#37474F', '#1B5E20', '#B71C1C', '#37474F'],
  ['#B71C1C', '#37474F', '#37474F', '#1B5E20'],
];

export default function TacticalLogo({ size = 'large' }: TacticalLogoProps) {
  const isLarge = size === 'large';
  const gridSize = isLarge ? 52 : 32;
  const cellSize = gridSize / 4;

  const scale = useSharedValue(0.7);
  const opacity = useSharedValue(0);
  const scanLine = useSharedValue(-gridSize);
  const glowPulse = useSharedValue(0.6);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 500 });
    scale.value = withSpring(1, { damping: 7 });

    if (isLarge) {
      scanLine.value = withRepeat(
        withSequence(
          withTiming(gridSize, { duration: 1800 }),
          withDelay(600, withTiming(-gridSize, { duration: 0 }))
        ),
        -1,
        false
      );

      glowPulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1000 }),
          withTiming(0.5, { duration: 1000 })
        ),
        -1,
        true
      );
    }
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const scanStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: 0,
    right: 0,
    height: cellSize,
    backgroundColor: 'rgba(79, 195, 247, 0.15)',
    transform: [{ translateY: scanLine.value }],
  }));

  const crosshairStyle = useAnimatedStyle(() => ({
    opacity: glowPulse.value,
  }));

  return (
    <Animated.View style={[styles.wrapper, containerStyle]}>
      {/* Grid preview */}
      <View style={[styles.grid, { width: gridSize, height: gridSize }]}>
        {GRID_COLORS.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map((color, ci) => (
              <View
                key={ci}
                style={[
                  styles.cell,
                  { width: cellSize, height: cellSize, backgroundColor: color },
                  ri === 1 && ci === 1 && styles.characterCell,
                ]}
              />
            ))}
          </View>
        ))}
        {/* Scan line animation */}
        {isLarge && <Animated.View style={scanStyle} />}
        {/* Crosshair on character cell */}
        <Animated.View
          style={[
            styles.crosshair,
            {
              top: cellSize + cellSize * 0.1,
              left: cellSize + cellSize * 0.1,
              width: cellSize * 0.8,
              height: cellSize * 0.8,
            },
            crosshairStyle,
          ]}
        />
      </View>

      {/* Title text */}
      {isLarge && (
        <View style={styles.titleRow}>
          <Text style={styles.titleTactical}>TACTICAL</Text>
          <Text style={styles.titleGrid}>GRID</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  grid: {
    borderWidth: 1.5,
    borderColor: '#4FC3F7',
    overflow: 'hidden',
    borderRadius: 4,
  },
  row: { flexDirection: 'row' },
  cell: { borderWidth: 0.5, borderColor: '#102027' },
  characterCell: {
    borderWidth: 1.5,
    borderColor: '#80DEEA',
  },
  crosshair: {
    position: 'absolute',
    borderWidth: 1.5,
    borderColor: '#4FC3F7',
    borderRadius: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
    gap: 6,
  },
  titleTactical: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ECEFF1',
    letterSpacing: 4,
  },
  titleGrid: {
    fontSize: 28,
    fontWeight: '900',
    color: '#4FC3F7',
    letterSpacing: 4,
  },
});
