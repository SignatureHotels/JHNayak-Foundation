import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useStocksGridStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.mt(3),
    },
    headerContainer: {
      ...commonStyles.mb(2),
    },
    compareButton: {
      '& .MuiSvgIcon-root': {
        color: themeColors.textSecondary,
      },
    },
    gridContainer: {
      width: '100%',
    },
    checkboxCell: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...commonStyles.paddingY(1),
      borderRight: 'none',
    },
    checkboxHeader: {
      ...commonStyles.paddingY(1),
      textAlign: 'center' as const,
      borderRight: 'none',
    },
    tickerCell: {
      ...commonStyles.paddingX(1),
      borderLeft: 'none',
    },
    tickerHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
      borderLeft: 'none',
    },
    companyCell: {
      ...commonStyles.paddingX(1.5),
    },
    companyHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    numericCell: {
      ...commonStyles.paddingX(1),
      textAlign: 'left' as const,
    },
    numericHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    centeredCell: {
      ...commonStyles.paddingX(1),
    },
    centeredHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    flagCell: {
      ...commonStyles.paddingX(1.5),
    },
    flagHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    gridContainerStyle: {
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
      width: '100%',
    },
    checkboxColumnWidth: (() => {
      const spacingValue = theme.spacing(6.25); // 50px = 6.25 * 8px
      return typeof spacingValue === 'string'
        ? parseInt(spacingValue, 10)
        : spacingValue;
    })(),
  };
};

