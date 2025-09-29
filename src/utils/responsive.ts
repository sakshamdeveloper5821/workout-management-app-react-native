import { Dimensions, PixelRatio, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions from your Figma or design (iPhone X)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/**
 * Width percentage of screen width
 */
export const wp = (percent: number): number =>
  (SCREEN_WIDTH * percent) / 100;

/**
 * Height percentage of screen height
 */
export const hp = (percent: number): number =>
  (SCREEN_HEIGHT * percent) / 100;

/**
 * Responsive font size based on screen width
 */
export const RF = (size: number): number => {
  const scale = SCREEN_WIDTH / BASE_WIDTH;
  return Math.round(PixelRatio.roundToNearestPixel(size * scale));
};

/**
 * Responsive line-height (good for text readability)
 */
export const RLH = (lineHeight: number): number => {
  const scale = SCREEN_HEIGHT / BASE_HEIGHT;
  return Math.round(PixelRatio.roundToNearestPixel(lineHeight * scale));
};

/**
 * Horizontal spacing (use for marginHorizontal or paddingHorizontal)
 */
export const horizontal = (percent: number): number =>
  (SCREEN_WIDTH * percent) / 100;

/**
 * Vertical spacing (use for marginVertical or paddingVertical)
 */
export const vertical = (percent: number): number =>
  (SCREEN_HEIGHT * percent) / 100;

export const isIOS: boolean = Platform.OS === 'ios';
export const isAndroid: boolean = Platform.OS === 'android';
