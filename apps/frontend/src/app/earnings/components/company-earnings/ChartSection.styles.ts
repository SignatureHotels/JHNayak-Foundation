import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useChartSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(1),
    },
    headerContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
    },
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    getLegendDot: (backgroundColor: string) => ({
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(backgroundColor),
    }),
    legendText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
    },
    showEstimatesButton: {
      ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.2)),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(0.75),
      textTransform: 'none' as const,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      border: `1px solid ${alpha(themeColors.lightBlue, 0.3)}`,
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
      },
    },
  };
};

