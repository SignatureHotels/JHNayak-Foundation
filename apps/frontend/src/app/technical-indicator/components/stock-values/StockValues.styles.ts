import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

export const useStockValuesStyles = (colorMode: TechnicalIndicatorColorMode) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const colors = getTechnicalIndicatorPalette(colorMode);

  return {
    container: {
      width: 'fit-content',
      maxWidth: '100%',
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.subtleBorder}`,
      ...commonStyles.borderRadius(1),
      padding: theme.spacing(1.5, 2),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing(0.5),
      transition: 'background-color 180ms ease, border-color 180ms ease',
      [theme.breakpoints.down('lg')]: {
        alignItems: 'flex-start',
        flexDirection: 'column' as const,
        width: '100%',
      },
      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(0.5),
      },
    },
    metricsWrapper: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, minmax(96px, max-content))',
      columnGap: theme.spacing(2.75),
      rowGap: theme.spacing(1.5),
      flex: 1,
      width: 'auto',
      [theme.breakpoints.down('lg')]: {
        gridTemplateColumns: 'repeat(3, minmax(120px, 1fr))',
        width: '100%',
      },
      [theme.breakpoints.down('sm')]: {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        columnGap: theme.spacing(2),
      },
    },
    metricItem: {
      minWidth: 0,
    },
    metricLabel: {
      color: colors.textMuted,
      fontSize: '0.8125rem',
      fontWeight: 500,
      lineHeight: 1.25,
      marginBottom: theme.spacing(0.75),
      whiteSpace: 'nowrap' as const,
      [theme.breakpoints.down('md')]: {
        fontSize: '0.75rem',
      },
    },
    metricValue: (color?: string) => ({
      color: color || '#FF3D75',
      fontSize: '1rem',
      fontWeight: 700,
      lineHeight: 1.25,
      whiteSpace: 'nowrap' as const,
      [theme.breakpoints.down('md')]: {
        fontSize: '0.875rem',
      },
    }),
    selectWrapper: {
      flexShrink: 0,
      minWidth: theme.spacing(19),
      [theme.breakpoints.down('lg')]: {
        alignSelf: 'flex-end',
      },
      [theme.breakpoints.down('sm')]: {
        alignSelf: 'stretch',
        minWidth: 0,
        width: '100%',
      },
    },
    select: {
      width: '100%',
      height: theme.spacing(4.5),
      color: colors.text,
      fontSize: '0.9375rem',
      fontWeight: 700,
      ...commonStyles.backgroundColor(colors.surfaceAlt),
      transition: 'background-color 180ms ease, color 180ms ease',
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: colors.border,
        borderWidth: 1,
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(colors.accent, 0.55),
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: colors.accent,
      },
      '& .MuiSelect-select': {
        display: 'flex',
        alignItems: 'center',
        padding: theme.spacing(0, 1.5),
      },
      '& .MuiSelect-icon': {
        color: colors.text,
      },
      [theme.breakpoints.down('md')]: {
        height: theme.spacing(4.25),
        fontSize: '0.875rem',
      },
    },
    menuItem: {
      fontSize: '0.875rem',
      color: colors.text,
      backgroundColor: colors.menu,
      '&.Mui-selected, &.Mui-selected:hover': {
        backgroundColor: colors.menuHover,
      },
      '&:hover': {
        backgroundColor: colors.menuHover,
      },
    },
  };
};
