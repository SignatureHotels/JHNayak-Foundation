import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useStockHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignStart,
      ...commonStyles.mb(1),
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
    },
    getTickerSquare: (backgroundColor: string) => ({
      width: theme.spacing(6),
      height: theme.spacing(6),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      fontWeight: (theme.typography.h6.fontWeight || 700) as number,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      color: themeColors.white,
      backgroundColor,
      flexShrink: 0,
    }),
    infoContainer: {
      ...commonStyles.flexColumnGap(0.5),
    },
    tickerText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight as number,
    },
    companyNameText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    priceContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mt(0.5),
    },
    priceText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    getPriceChangeText: (isPositive: boolean) => ({
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      color: isPositive
        ? COMPONENT_COLORS.PRICE_POSITIVE
        : COMPONENT_COLORS.PRICE_NEGATIVE,
    }),
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
    },
  };
};

