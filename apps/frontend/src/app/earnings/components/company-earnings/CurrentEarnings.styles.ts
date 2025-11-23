import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCurrentEarningsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
    },
    headerContainer: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.mb(1),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    cardLayout: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(1.5),
    },
    metricsContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    metricRow: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      minWidth: '40px',
    },
    metricValuesContainer: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      ...commonStyles.flexJustifyBetween,
    },
    estimateValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    actualValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    beatPercent: {
      color: COMPONENT_COLORS.PRICE_POSITIVE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    transcriptButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.25),
      textTransform: 'none' as const,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      border: 'none',
      width: '100%',
      ...commonStyles.mt(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN_HOVER),
      },
    },
  };
};

