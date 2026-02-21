import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../assets/styles/commonStyles';
import { themeColors } from '../../../theme/palette';

export const useHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      position: 'relative' as const,
      zIndex: 100,
    },
    headerContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      [theme.breakpoints.down('sm')]: {
        flexDirection: 'column',
        gap: theme.spacing(2),
        alignItems: 'flex-start',
      },
    },
    leftWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-start',
      alignItems: 'center',
      [theme.breakpoints.down('sm')]: {
        display: 'none', // Hide "RESEARCH COPILOT" title on mobile
      },
    },
    centerWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      [theme.breakpoints.down('sm')]: {
        justifyContent: 'flex-start',
        width: '100%',
      },
    },
    rightWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      [theme.breakpoints.down('sm')]: {
        width: '100%',
      },
    },
    title: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
      [theme.breakpoints.down('md')]: {
        fontSize: '1.5rem',
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'flex-end',
      [theme.breakpoints.down('sm')]: {
        justifyContent: 'flex-start',
      },
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(50),
      width: '100%',
      [theme.breakpoints.down('sm')]: {
        minWidth: 'unset',
        maxWidth: '100%',
      },
    },
  };
};

