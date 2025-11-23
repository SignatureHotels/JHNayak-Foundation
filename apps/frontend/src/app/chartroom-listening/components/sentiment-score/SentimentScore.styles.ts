import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSentimentScoreStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      maxWidth: theme.spacing(110), // 880px / 8 = 110
      height: theme.spacing(67.625), // 541px / 8 = 67.625
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1.5),
      minHeight: 0,
    },
    header: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.flexAlignStart,
      padding: theme.spacing(2, 3),
      ...commonStyles.mb(2),
    },
    title: {
      color: themeColors.white,
      fontSize: (theme.typography.h6.fontSize || '16px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      lineHeight: 1.5,
    },
    rsiText: {
      color: themeColors.green,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.5,
    },
    cardLayout: {
      ...commonStyles.paddingLeft(0),
      ...commonStyles.paddingRight(0),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    chartContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
    chartPlaceholder: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      textAlign: 'center' as const,
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
  };
};

