
// Business Rules & UI Constants

export const BUSINESS_RULES = {
  maxConsecutiveAbsences: 3,
  lowAttendanceThreshold: 85, // Percentage
  absenteeismWarningDays: 30, // Lookback period
  lateToleranceMinutes: 15,
  workingDays: [1, 2, 3, 4, 5], // Monday to Friday
};

export const UI_CONSTANTS = {
  logo: {
    width: 150,
    height: 50,
  },
  avatar: {
    small: 32,
    medium: 48,
    large: 64,
  },
  icons: {
    default: 24,
    small: 20,
    large: 32,
  },
  colors: {
    brand: '#4f46e5', // Indigo 600
    success: '#10b981', // Emerald 500
    danger: '#ef4444', // Red 500
    warning: '#f59e0b', // Amber 500
  }
};
