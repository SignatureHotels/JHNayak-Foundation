import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useWordCloudStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      maxWidth: theme.spacing(110), // 880px / 8 = 110
      ...commonStyles.backgroundColor(themeColors.black),
      height: theme.spacing(32.625), // 261px / 8 = 32.625
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
  };
};

export const useWordCloudHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: (theme.typography.h6.fontSize || '16px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      lineHeight: 1.5,
    },
    copyButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
  };
};

export const useWordCloudContentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    wordCloudContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      alignContent: 'flex-start',
      gap: theme.spacing(1, 1.5),
      padding: theme.spacing(2, 3),
      flex: 1,
      minHeight: 0,
      overflow: 'hidden',
      height: 'calc(100% - 64px)', // Subtract header height
    },
    getWord: (size: 'large' | 'medium' | 'small', color: 'white' | 'red') => ({
      color: color === 'red' ? themeColors.red : themeColors.white,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.2,
      cursor: 'default',
      whiteSpace: 'nowrap' as const,
      ...(size === 'large' && {
        fontSize: theme.spacing(3.5), // 28px / 8 = 3.5
        fontWeight: (theme.typography.button.fontWeight || 500) as number,
      }),
      ...(size === 'medium' && {
        fontSize: theme.spacing(2.25), // 18px / 8 = 2.25
        fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      }),
      ...(size === 'small' && {
        fontSize: (theme.typography.body2.fontSize || '14px') as string,
        fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      }),
    }),
  };
};
