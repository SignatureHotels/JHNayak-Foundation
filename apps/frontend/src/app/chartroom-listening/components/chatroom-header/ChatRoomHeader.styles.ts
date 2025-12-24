import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSectionHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      ...commonStyles.mb(0.2),
      ...commonStyles.mt(0.1),
      position: 'relative' as const,
      zIndex: 100,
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
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'flex-end',
      [theme.breakpoints.down('md')]: {
        justifyContent: 'center',
        width: '100%',
        marginTop: theme.spacing(1),
      },
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(37.5),
      maxWidth: theme.spacing(50),
      [theme.breakpoints.down('md')]: {
        minWidth: '100%',
        maxWidth: '100%',
      },
    },
  };
};

