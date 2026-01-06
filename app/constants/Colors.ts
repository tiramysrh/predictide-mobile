/**
 * Predictide Theme: Nude Green / Aesthetic / Earthy
 */

const tintColorLight = '#7A9A74';
const tintColorDark = '#fff';

export default {
  light: {
    text: '#2F3E2F',
    background: '#F4F7F4', // Very light green-white
    tint: tintColorLight,
    icon: '#6B7C6B',
    tabIconDefault: '#C2CFC2',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff',
    background: '#1A1E1A',
    tint: tintColorDark,
    icon: '#9BAA9B',
    tabIconDefault: '#9BAA9B',
    tabIconSelected: tintColorDark,
  },
  // Custom App Colors
  primary: '#7A9A74',        // Sage Green - Main Buttons/Headers
  secondary: '#A4C3A2',      // Lighter Sage - Accents
  surface: '#FFFFFF',        // Pure white - Cards/Inputs
  inputBackground: '#E8EEE8',// Light grey-green for text inputs
  text: '#2F3E2F',           // Dark Green/Grey - Main Text
  subtext: '#6B7C6B',        // Muted Green - Subheaders
  border: '#D1DBD1',         // Light border
  danger: '#D9534F',         // Red - High Toxicity
  warning: '#F0AD4E',        // Orange - Warning
  safe: '#7A9A74',           // Green - Safe status
};