import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useProjectionCardStyles = () => {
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
    contentRow: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      position: 'relative' as const,
    },
    leftSection: {
      flexShrink: 0,
    },
    title: {
      color: themeColors.white,
      fontSize: (theme.typography.h5.fontSize || '18px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.h5.fontWeight || 600) as number,
      lineHeight: 1.25,
    },
    centerSection: {
      ...commonStyles.flexColumnGap(1),
      flex: 1,
      ...commonStyles.flexAlignCenter,
    },
    companyName: {
      color: themeColors.white,
      fontSize: (theme.typography.h5.fontSize || '18px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.h5.fontWeight || 600) as number,
      lineHeight: 1.25,
      textAlign: 'center' as const,
    },
    metricsContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexWrap: 'wrap' as const,
    },
    metric: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.caption.fontSize || '12px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.caption.fontWeight || 400) as number,
      lineHeight: 1.5,
    },
    separator: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.caption.fontSize || '12px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      ...commonStyles.mx(0.5),
    },
    rightSection: {
      ...commonStyles.flexRowGap(1),
      flexShrink: 0,
    },
    getScenarioButton: (isActive: boolean) => ({
      border: isActive
        ? `1px solid ${themeColors.lightBlue}`
        : '1px solid transparent',
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingY(0.75),
      ...commonStyles.paddingX(2),
      textTransform: 'none' as const,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
    }),
  };
};

