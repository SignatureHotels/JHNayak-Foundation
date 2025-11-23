import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCompareStocksTableRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    bodyRow: {
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
      '&:last-child td': {
        borderBottom: 'none',
      },
    },
    metricCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
    },
    metricText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    valueCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    valueText: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    noDataText: {
      color: alpha(themeColors.white, 0.5),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    industryCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
    },
    industryText: {
      color: alpha(themeColors.white, 0.6),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

