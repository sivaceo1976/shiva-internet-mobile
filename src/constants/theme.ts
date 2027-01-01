export const Colors = {
  // Brand palette matching PWA (siva-internet: #4f46e5 indigo, #061834 navy hero, #ea580c orange, #16a34a green)
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#EEF2FF',
  primaryBorder: '#C7D2FE',
  indigoDeep: '#1E1B4B',
  indigoText: '#4338CA',
  violet: '#7C3AED',

  heroBg: '#061834',
  heroBgMid: '#0A254D',
  heroBgDeep: '#081A36',
  heroAccentSky: '#7DD3FC',

  orange: '#EA580C',
  orangeDark: '#C2410C',
  orangeLight: '#FFF7ED',
  orangeBorder: '#FED7AA',
  orangeSub: '#FFEDD5',

  blue: '#2563EB',
  sky: '#0EA5E9',
  teal: '#0D9488',
  emerald: '#059669',
  emeraldDark: '#047857',

  headerBg: '#0F172A',
  headerText: '#FFFFFF',
  headerSubtext: '#CBD5E1',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F1F5F9',

  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',

  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  success: '#059669',
  successDark: '#065F46',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',

  warning: '#D97706',
  warningDark: '#92400E',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',
  amberBright: '#FBBF24',

  roseBg: '#FFE4E6',
  roseText: '#9F1239',
  roseBorder: '#FECDD3',

  error: '#DC2626',
  errorDark: '#991B1B',
  errorBg: '#FEF2F2',
  errorBorder: '#FECACA',

  info: '#2563EB',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',

  whatsapp: '#16A34A',
  whatsappDark: '#15803D',
  whatsappBg: '#F0FDF4',
  whatsappBorder: '#BBF7D0',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subtle: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  floating: {
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 5,
  },
} as const;
