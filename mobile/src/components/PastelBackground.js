import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

/**
 * Dreamy pastel lilac -> blush peach -> soft pearl mesh gradient backdrop
 * powered by react-native-svg (zero extra native packages needed).
 */
export default function PastelBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="baseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#F0D8F8" />
            <Stop offset="45%" stopColor="#F6E5DF" />
            <Stop offset="100%" stopColor="#F5F0F7" />
          </LinearGradient>

          <RadialGradient id="lilacGlow" cx="65%" cy="4%" rx="62%" ry="32%">
            <Stop offset="0%" stopColor="#DFB4F7" stopOpacity="0.88" />
            <Stop offset="60%" stopColor="#EDD3FA" stopOpacity="0.35" />
            <Stop offset="100%" stopColor="#F6E5DF" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="peachGlow" cx="8%" cy="32%" rx="58%" ry="34%">
            <Stop offset="0%" stopColor="#F6CFB8" stopOpacity="0.78" />
            <Stop offset="65%" stopColor="#F7E3D7" stopOpacity="0.28" />
            <Stop offset="100%" stopColor="#F5F0F7" stopOpacity="0" />
          </RadialGradient>

          <RadialGradient id="bottomLilac" cx="82%" cy="92%" rx="60%" ry="32%">
            <Stop offset="0%" stopColor="#DEC0F8" stopOpacity="0.65" />
            <Stop offset="60%" stopColor="#EFE3FA" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#F5F0F7" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x="0" y="0" width="100" height="100" fill="url(#baseGrad)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#lilacGlow)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#peachGlow)" />
        <Rect x="0" y="0" width="100" height="100" fill="url(#bottomLilac)" />
      </Svg>
    </View>
  );
}
