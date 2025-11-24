import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useMicroportSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(2),
      ...commonStyles.paddingX(3),
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    iconContainer: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      ...commonStyles.borderRadius(0.75),
      backgroundColor: themeColors.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconCircle: {
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      borderRadius: '50%',
      backgroundColor: '#2D4A7C', // Dark blue circle
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconDiamond: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      backgroundColor: themeColors.red,
      transform: 'rotate(45deg)',
    },
    companyInfo: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    companyName: {
      color: themeColors.white,
      fontSize: (theme.typography.h2.fontSize || '24px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.h2.fontWeight || 600) as number,
      lineHeight: 1.25,
      textTransform: 'uppercase' as const,
    },
    stockPerformance: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignStart,
    },
    stockValue: {
      color: themeColors.green,
      fontSize: (theme.typography.caption.fontSize || '12px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.caption.fontWeight || 400) as number,
      lineHeight: 1.5,
    },
    stockPercentage: {
      color: themeColors.green,
      fontSize: (theme.typography.caption.fontSize || '12px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.caption.fontWeight || 400) as number,
      lineHeight: 1.5,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    earningsButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(2),
      textTransform: 'none' as const,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: (theme.typography.button.fontSize || '14px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.button.fontWeight || 500) as number,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
    },
    cashFlowButton: {
      border: '1px solid transparent',
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(2),
      textTransform: 'none' as const,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: (theme.typography.button.fontSize || '14px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.button.fontWeight || 500) as number,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
      },
    },
  };
};

