import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useDigitalTwinHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      position: 'relative' as const,
      zIndex: 100,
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
      minWidth: 0,
      [theme.breakpoints.down('md')]: {
        width: '100%',
        justifyContent: 'center',
      },
    },
    centerWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minWidth: 0,
      [theme.breakpoints.down('md')]: {
        width: '100%',
      },
    },
    rightWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      minWidth: 0,
      [theme.breakpoints.down('md')]: {
        width: '100%',
        justifyContent: 'center',
      },
    },
    title: {
      color: themeColors.white,
      lineHeight: 1.25,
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
  };
};
