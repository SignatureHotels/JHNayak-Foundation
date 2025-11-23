import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePreviousEarningsListStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      ...commonStyles.mb(1),
    },
    earningsList: {
      ...commonStyles.flexColumnGap(1.5),
    },
    earningsCard: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      display: 'grid',
      gridTemplateColumns: 'auto auto 1fr 1fr',
      gap: theme.spacing(2),
      ...commonStyles.flexAlignStart,
    },
    column1: {
      ...commonStyles.flexColumnGap(0.5),
      minWidth: '100px',
    },
    quarterText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    column2: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
      minWidth: '120px',
    },
    getBeatChip: (isPositive: boolean) => ({
      ...commonStyles.backgroundColor(
        isPositive
          ? alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.2)
          : alpha(COMPONENT_COLORS.PRICE_NEGATIVE, 0.2)
      ),
      color: isPositive
        ? COMPONENT_COLORS.PRICE_POSITIVE
        : COMPONENT_COLORS.PRICE_NEGATIVE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      height: '24px',
      border: `1px solid ${
        isPositive
          ? alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.3)
          : alpha(COMPONENT_COLORS.PRICE_NEGATIVE, 0.3)
      }`,
      '& .MuiChip-label': {
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0),
      },
    }),
    column3: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
    },
    column4: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
    },
    metricColumn: {
      ...commonStyles.flexColumnGap(0.75),
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

