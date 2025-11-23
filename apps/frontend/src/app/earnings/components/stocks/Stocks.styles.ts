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
      minWidth: '200px',
      ...commonStyles.flexColumnGap(1),
    },
    dayHeader: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1.5),
    },
    dayLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
    dateLabel: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight as number,
    },
    dateLabelActive: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight as number,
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
      height: '1px',
      backgroundColor: alpha(themeColors.white, 0.1),
      ...commonStyles.mt(1),
    },
    stocksGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: theme.spacing(1),
      minHeight: '400px',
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
    statusDot: {
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      backgroundColor: themeColors.lightBlue,
    },
    statusText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      opacity: 0.9,
    },
    getTickerSquare: (backgroundColor: string) => ({
      width: theme.spacing(5.5),
      height: theme.spacing(5.5),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      fontWeight: (theme.typography.h6.fontWeight || 700) as number,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      color: themeColors.white,
      backgroundColor,
      boxShadow: `0px 2px 4px ${alpha(themeColors.black, 0.2)}`,
    }),
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      textAlign: 'center' as const,
      opacity: 0.9,
      lineHeight: 1.2,
    },
    stockCard: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      minHeight: '80px',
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
    emptyState: {
      gridColumn: '1 / -1',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(3),
      minHeight: '100px',
    },
    emptyStateText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

