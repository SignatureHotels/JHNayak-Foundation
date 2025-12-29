import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCompanyInsiderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(2),
      padding: theme.spacing(2),
      flex: 1,
      height: '100%',
      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(1.5),
      },
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h5"
      lineHeight: 1.25,
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      overflowX: 'auto' as const,
      display: 'block',
      [theme.breakpoints.up('md')]: {
        display: 'table',
      },
    },
    tableHeader: {
      color: alpha(themeColors.white, 0.7),
      // fontSize and fontWeight handled by Typography variant="body2"
      textAlign: 'left',
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    tableCell: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    typeBuy: {
      color: themeColors.green,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
    typeSale: {
      color: themeColors.red,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
  };
};

