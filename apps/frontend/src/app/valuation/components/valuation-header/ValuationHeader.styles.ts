import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useValuationHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(3),
      position: 'relative' as const,
      zIndex: 100,
    },
    headerContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    leftWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-start',
      alignItems: 'center',
    },
    centerWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
    rightWrapper: {
      flex: 1,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    title: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'flex-end',
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
    },
  };
};

