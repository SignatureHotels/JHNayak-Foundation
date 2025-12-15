import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useEarningsOutlookStyles = () => {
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
      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(1.5),
      },
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column' as const,
        alignItems: 'flex-start',
        gap: theme.spacing(1.5),
      },
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h5"
      lineHeight: 1.25,
    },
    toggleContainer: {
      ...commonStyles.flexRowGap(1),
    },
    toggleButton: (isActive: boolean) => ({
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      ...commonStyles.borderRadius(1),
      border: `1px solid ${themeColors.lightBlue}`,
      backgroundColor: isActive ? themeColors.lightBlue : 'transparent',
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        opacity: 0.8,
      },
    }),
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
    tableHeaderFirst: {
      color: alpha(themeColors.white, 0.7),
      // fontSize and fontWeight handled by Typography variant="body2"
      textAlign: 'left',
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: '40%',
    },
    tableCell: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    tableCellFirst: {
      color: alpha(themeColors.white, 0.7),
      // fontSize and fontWeight handled by Typography variant="body2"
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
  };
};

