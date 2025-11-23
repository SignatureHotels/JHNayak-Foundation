import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useHeatmapCellStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    getCell: (backgroundColor: string) => ({
      aspectRatio: '1',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.borderRadius(0.5),
      minHeight: theme.spacing(7.5),
      backgroundColor,
    }),
    cellValue: {
      color: themeColors.black,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
    },
  };
};

