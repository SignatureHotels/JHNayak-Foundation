import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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

