import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Prediction } from '../types/game';
import { hapticMedium } from '../utils/haptics';

interface PredictionButtonsProps {
  onPredict: (p: Prediction) => void;
  hintsLeft: number;
  onHint: () => void;
}

export default function PredictionButtons({
  onPredict,
  hintsLeft,
  onHint,
}: PredictionButtonsProps) {
  const handlePredict = (p: Prediction) => {
    hapticMedium();
    onPredict(p);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tahminini yap:</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.btn, styles.surviveBtn]}
          onPress={() => handlePredict('survive')}
          activeOpacity={0.75}
        >
          <Text style={styles.btnEmoji}>✅</Text>
          <Text style={styles.btnText}>Yaşar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.dieBtn]}
          onPress={() => handlePredict('die')}
          activeOpacity={0.75}
        >
          <Text style={styles.btnEmoji}>💀</Text>
          <Text style={styles.btnText}>Ölür</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.hintBtn, hintsLeft === 0 && styles.hintDisabled]}
        onPress={hintsLeft > 0 ? onHint : undefined}
        activeOpacity={0.7}
      >
        <Text style={styles.hintText}>
          🔍 İpucu ({hintsLeft} hak)
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginVertical: 4 },
  label: {
    color: '#FFF176',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  row: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  btn: {
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 14,
    minWidth: 120,
    alignItems: 'center',
    gap: 4,
  },
  surviveBtn: { backgroundColor: '#1B5E20', borderWidth: 1, borderColor: '#4CAF50' },
  dieBtn:    { backgroundColor: '#7F0000', borderWidth: 1, borderColor: '#EF5350' },
  btnEmoji:  { fontSize: 22 },
  btnText:   { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
  hintBtn: {
    backgroundColor: '#1A237E',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3F51B5',
  },
  hintDisabled: { opacity: 0.3 },
  hintText: { color: '#C5CAE9', fontSize: 13, fontWeight: '600' },
});
