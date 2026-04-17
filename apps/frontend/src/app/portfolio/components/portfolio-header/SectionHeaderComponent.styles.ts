import { useTheme } from '@mui/material';
import { alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';


export const useSectionHeaderComponentStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignCenter,
    },
    toggleContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexRowGap(1),
      cursor: 'pointer',
      backgroundColor: alpha(themeColors.black, 0.5),
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.5),
      ...commonStyles.borderRadius(20),
    },
    toggleLabel: (active: boolean) => ({
      color: active ? themeColors.lightBlue : themeColors.textSecondary,
      fontWeight: active ? 600 : 400,
      fontSize: '0.75rem',
    }),
    toggleSwitch: (isMarket: boolean) => ({
      width: 40,
      height: 20,
      backgroundColor: alpha(themeColors.lightBlue, 0.2),
      ...commonStyles.borderRadius(10),
      position: 'relative',
      '&::after': {
        content: '""',
        position: 'absolute',
        top: 2,
        left: isMarket ? 22 : 2,
        width: 16,
        height: 16,
        backgroundColor: themeColors.lightBlue,
        ...commonStyles.borderRadius(10),
        transition: 'left 0.2s ease',
      },
    }),
    newPortfolioButton: {
      border: `1px solid ${alpha(themeColors.lightBlue, 0.5)}`,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(0.75),
      textTransform: 'none' as const,
      fontSize: '0.875rem',
      backgroundColor: alpha(themeColors.lightBlue, 0.1),
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.2),
      },
    },
    ingestionJobsButton: {
      border: `1px solid ${alpha(themeColors.white, 0.15)}`,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(0.75),
      textTransform: 'none' as const,
      fontSize: '0.875rem',
      backgroundColor: alpha(themeColors.white, 0.04),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.08),
      },
    },
  };
};

