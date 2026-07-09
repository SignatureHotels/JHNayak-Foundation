import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

export const useTechnicalIndicatorHeaderStyles = (
  colorMode: TechnicalIndicatorColorMode
) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const colors = getTechnicalIndicatorPalette(colorMode);

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.border}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      position: 'relative' as const,
      zIndex: 100,
      transition: 'background-color 180ms ease, border-color 180ms ease',
      [theme.breakpoints.down('md')]: {
        padding: `${theme.spacing(1)} ${theme.spacing(2)}`,
      },
    },
    headerContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column' as const,
        alignItems: 'center',
        gap: theme.spacing(1.5),
      },
    },
    leftWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-start',
      alignItems: 'center',
      [theme.breakpoints.down('md')]: {
        width: '100%',
        justifyContent: 'center',
      },
    },
    centerWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      [theme.breakpoints.down('md')]: {
        width: '100%',
      },
    },
    rightWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      [theme.breakpoints.down('md')]: {
        width: '100%',
        justifyContent: 'center',
      },
    },
    title: {
      color: colors.text,
      lineHeight: 1.25,
      transition: 'color 180ms ease',
      [theme.breakpoints.down('md')]: {
        fontSize: theme.typography.h5.fontSize,
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'flex-end',
      [theme.breakpoints.down('md')]: {
        justifyContent: 'center',
      },
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
      [theme.breakpoints.down('md')]: {
        minWidth: '100%',
        maxWidth: '100%',
      },
    },
    searchTrigger: {
      cursor: 'pointer',
      width: '100%',
      display: 'flex',
      justifyContent: 'flex-end',
    },
    modeToggle: {
      appearance: 'none',
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      marginRight: theme.spacing(1),
      borderRadius: theme.spacing(0.6),
      border: `1px solid ${colors.border}`,
      backgroundColor: colors.surfaceAlt,
      color: colors.text,
      cursor: 'pointer',
      transition:
        'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
      '&:hover': {
        borderColor: alpha(colors.accent, 0.75),
        color: colors.accent,
      },
    },
  };
};
