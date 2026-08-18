import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from 'react-native-reanimated';

interface ScoreFlashProps {
  value: number;
  trigger: number; // increment this to retrigger
}

export default function ScoreFlash({ value, trigger }: ScoreFlashProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(0.5);

  useEffect(() => {
    if (trigger === 0) return;
    opacity.value = 1;
    translateY.value = 0;
    scale.value = 0.5;

    scale.value = withSpring(1.4, { damping: 5 });
    translateY.value = withSequence(
      withTiming(-30, { duration: 400 }),
      withTiming(-60, { duration: 400 })
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(1, { duration: 500 }),
      withTiming(0, { duration: 300 })
    );
  }, [trigger]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const isPositive = value > 0;

  return (
    <Animated.View style={[styles.container, animStyle]}>
      <Text style={[styles.text, { color: isPositive ? '#69F0AE' : '#FF5252' }]}>
        {isPositive ? `+${value}` : `${value}`}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 999,
  },
  text: {
    fontSize: 28,
    fontWeight: '900',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
});
