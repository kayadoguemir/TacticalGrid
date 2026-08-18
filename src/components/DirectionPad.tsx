import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Direction } from '../types/game';
import { hapticLight } from '../utils/haptics';

interface DirectionPadProps {
  onDirectionPress: (dir: Direction) => void;
  disabled: boolean;
}

export default function DirectionPad({ onDirectionPress, disabled }: DirectionPadProps) {
  const handlePress = (dir: Direction) => {
    if (disabled) return;
    hapticLight();
    onDirectionPress(dir);
  };

  const Btn = ({ dir, label }: { dir: Direction; label: string }) => (
    <TouchableOpacity
      style={[styles.btn, disabled && styles.disabled]}
      onPress={() => handlePress(dir)}
      activeOpacity={0.65}
    >
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.pad}>
      <View style={styles.row}>
        <Btn dir="up" label="▲" />
      </View>
      <View style={styles.row}>
        <Btn dir="left" label="◀" />
        <View style={styles.mid} />
        <Btn dir="right" label="▶" />
      </View>
      <View style={styles.row}>
        <Btn dir="down" label="▼" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  btn: {
    width: 58,
    height: 58,
    backgroundColor: '#1E3A5F',
    borderRadius: 12,
    margin: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  disabled: { opacity: 0.25 },
  label: { color: '#90CAF9', fontSize: 22, fontWeight: 'bold' },
  mid: { width: 58, height: 58, margin: 4 },
});
