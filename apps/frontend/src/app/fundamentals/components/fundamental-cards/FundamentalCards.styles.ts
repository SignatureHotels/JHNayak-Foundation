import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFundamentalCardsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardsRow: {
      width: '100%',
      ...commonStyles.flexRowGap(2),
      boxSizing: 'border-box',
    },
    card: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(0),
    },
    cardTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h6"
      lineHeight: 1.5,
      ...commonStyles.mb(2),
    },
    metricsContainer: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    metricRow: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      textAlign: 'left',
    },
    metricValue: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      textAlign: 'right',
    },
    loadingContainer: {
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      padding: theme.spacing(4),
      minHeight: theme.spacing(20),
    },
  };
};

