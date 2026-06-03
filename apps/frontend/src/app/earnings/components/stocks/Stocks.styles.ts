import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useStocksStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.mt(0),
    },
    weekContainer: {
      ...commonStyles.flexRowGap(3),
      width: '100%',
      overflowX: 'auto',
    },
    dayColumn: {
      flex: 1,
      minWidth: theme.spacing(25), // 200px
      ...commonStyles.flexColumnGap(1),
    },
    dayHeader: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1.5),
    },
    dayLabel: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    dateLabel: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
    },
    dateLabelActive: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
      width: theme.spacing(5),
      height: theme.spacing(5),
      borderRadius: '50%',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: alpha(themeColors.lightBlue, 0.2),
      border: `2px solid ${alpha(themeColors.lightBlue, 0.5)}`,
    },
    dateLabelContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
    },
    dateSeparator: {
      width: '100%',
      height: theme.spacing(0.125), // 1px
      backgroundColor: alpha(themeColors.white, 0.1),
      ...commonStyles.mt(1),
    },
    stocksGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: theme.spacing(1),
    },
    daySections: {
      ...commonStyles.flexColumnGap(1.5),
      minHeight: theme.spacing(50), // 400px
    },
    statusSection: {
      ...commonStyles.flexColumnGap(0.75),
    },
    sectionHeader: {
      ...commonStyles.flexRowGap(0.75),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(0.5),
    },
    sectionAccent: {
      width: theme.spacing(0.5),
      height: theme.spacing(2.5),
      ...commonStyles.borderRadius(0.5),
      backgroundColor: themeColors.warning,
    },
    sectionTitle: {
      color: themeColors.white,
      opacity: 0.9,
      textTransform: 'uppercase' as const,
    },
    stateContainer: {
      minHeight: theme.spacing(50),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    tickerSquareContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mb(0.25),
      width: '100%',
    },
    statusContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(0.25),
    },
    getStatusDot: (reported: boolean) => ({
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      backgroundColor: reported ? themeColors.lightBlue : themeColors.warning,
    }),
    statusText: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
      opacity: 0.9,
    },
    getTickerSquare: (backgroundColor: string) => ({
      width: theme.spacing(5.5),
      height: theme.spacing(5.5),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      // fontSize, fontFamily, and fontWeight handled by Typography (for ticker square)
      color: themeColors.white,
      backgroundColor,
      boxShadow: `0px 2px 4px ${alpha(themeColors.black, 0.2)}`,
      overflow: 'hidden',
    }),
    logoPanel: {
      width: '100%',
      height: theme.spacing(5.5),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: themeColors.white,
      boxShadow: `0px 2px 4px ${alpha(themeColors.black, 0.2)}`,
      overflow: 'hidden',
    },
    tickerLogo: {
      width: '100%',
      height: '100%',
      objectFit: 'contain' as const,
      display: 'block',
    },
    companyName: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      textAlign: 'center' as const,
      opacity: 0.9,
      lineHeight: 1.2,
    },
    stockCardWrapper: {
      minWidth: 0,
    },
    clickableStockCardWrapper: {
      cursor: 'pointer',
    },
    stockCard: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      transition: 'all 0.2s ease',
      minHeight: theme.spacing(10), // 80px
      ...commonStyles.padding(1),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0.75),
      boxShadow: `0px 2px 4px ${alpha(themeColors.black, 0.2)}`,
      '&:hover': {
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
        transform: 'translateY(-2px)',
        boxShadow: `0px 4px 12px ${alpha(themeColors.black, 0.3)}`,
      },
    },
    tooltip: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.15)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(1.5),
      boxShadow: `0px 8px 24px ${alpha(themeColors.black, 0.35)}`,
      maxWidth: theme.spacing(34),
    },
    tooltipArrow: {
      color: themeColors.grey2,
    },
    tooltipContent: {
      ...commonStyles.flexColumnGap(0.5),
    },
    tooltipTitle: {
      color: themeColors.white,
    },
    tooltipText: {
      color: themeColors.textSecondary,
      lineHeight: 1.35,
    },
    emptyState: {
      gridColumn: '1 / -1',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(3),
      minHeight: theme.spacing(50), // 400px
    },
    emptyStateText: {
      color: themeColors.textSecondary,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    paginationContainer: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(3),
      flexWrap: 'wrap' as const,
    },
    paginationButton: {
      minWidth: theme.spacing(11),
      color: themeColors.white,
      borderColor: alpha(themeColors.white, 0.18),
      textTransform: 'none' as const,
      fontWeight: 700,
      letterSpacing: 0,
      '&:hover': {
        borderColor: alpha(themeColors.lightBlue, 0.65),
        backgroundColor: alpha(themeColors.lightBlue, 0.08),
      },
      '&.Mui-disabled': {
        color: alpha(themeColors.white, 0.35),
        borderColor: alpha(themeColors.white, 0.08),
      },
    },
    paginationText: {
      color: themeColors.textSecondary,
      minWidth: theme.spacing(20),
      textAlign: 'center' as const,
    },
  };
};
