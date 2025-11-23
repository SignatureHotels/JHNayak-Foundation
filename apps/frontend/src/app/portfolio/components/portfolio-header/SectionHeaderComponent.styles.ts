import { useTheme } from '@mui/material';
    import { alpha } from '@mui/material';
    import { useCommonStyles } from '../../../../assets/styles/commonStyles';
    import { themeColors } from '../../../../theme/palette';


export const useSectionHeaderComponentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    newPortfolioButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.lightBlue,
      },
    },
  };
};

