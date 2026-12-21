const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, {
  input: './src/global.css',
  // NativeWind 기본값은 14 — Figma(16px 기준) 수치와 맞추기 위해 16으로 고정
  inlineRem: 16,
});
