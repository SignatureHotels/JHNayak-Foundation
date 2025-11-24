import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingTop(2),
    },
    subContainer: {
      ...commonStyles.flexRowGap(2),
      justifyContent: 'center',
      ...commonStyles.flexAlignCenter,
    },
    filterButton: (isActive: boolean) => ({
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      cursor: 'pointer',
      backgroundColor: 'transparent',
      border: `1px solid ${themeColors.lightBlue}`,
      ...commonStyles.borderRadius(0.75),
      minWidth: 'auto',
    }),
    inactiveButtonText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'center',
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    activeButtonText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      textAlign: 'center',
    },
  };
};

