import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Circle, Path, G } from 'react-native-svg';

interface SoldierIconProps {
  size: number;
  color?: string;
  helmetColor?: string;
}

/**
 * Pixel-art style military soldier icon drawn with SVG primitives.
 * Fits inside a square of `size` x `size`.
 */
export default function SoldierIcon({
  size,
  color = '#90CAF9',
  helmetColor = '#4CAF50',
}: SoldierIconProps) {
  const s = size / 16; // 1 pixel unit = size/16

  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      {/* Helmet */}
      <Rect x="5" y="1" width="6" height="1" fill={helmetColor} />
      <Rect x="4" y="2" width="8" height="1" fill={helmetColor} />
      <Rect x="4" y="3" width="8" height="2" fill={helmetColor} />
      {/* Helmet brim */}
      <Rect x="3" y="5" width="10" height="1" fill={helmetColor} />

      {/* Face */}
      <Rect x="5" y="6" width="6" height="3" fill="#D4A574" />
      {/* Eyes */}
      <Rect x="6" y="7" width="1" height="1" fill="#1A1A2E" />
      <Rect x="9" y="7" width="1" height="1" fill="#1A1A2E" />

      {/* Neck */}
      <Rect x="7" y="9" width="2" height="1" fill="#D4A574" />

      {/* Body / uniform */}
      <Rect x="4" y="10" width="8" height="4" fill="#2E7D32" />
      {/* Uniform details - chest pockets */}
      <Rect x="5" y="11" width="2" height="1" fill="#1B5E20" />
      <Rect x="9" y="11" width="2" height="1" fill="#1B5E20" />
      {/* Belt */}
      <Rect x="4" y="13" width="8" height="1" fill="#4E342E" />

      {/* Arms */}
      <Rect x="2" y="10" width="2" height="3" fill="#2E7D32" />
      <Rect x="12" y="10" width="2" height="3" fill="#2E7D32" />
      {/* Hands */}
      <Rect x="2" y="13" width="2" height="1" fill="#D4A574" />
      <Rect x="12" y="13" width="2" height="1" fill="#D4A574" />

      {/* Legs */}
      <Rect x="5" y="14" width="2" height="2" fill="#1B5E20" />
      <Rect x="9" y="14" width="2" height="2" fill="#1B5E20" />

      {/* Boots */}
      <Rect x="4" y="15" width="3" height="1" fill="#212121" />
      <Rect x="9" y="15" width="3" height="1" fill="#212121" />

      {/* Rifle (right side) */}
      <Rect x="13" y="8" width="1" height="6" fill="#5D4037" />
      <Rect x="13" y="7" width="2" height="1" fill="#424242" />
    </Svg>
  );
}
