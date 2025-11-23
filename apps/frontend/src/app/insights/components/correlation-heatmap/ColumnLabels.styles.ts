import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useColumnLabelsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    columnLabelsContainer: {
      display: 'grid',
      gridTemplateColumns: `${theme.spacing(10)} repeat(4, 1fr)`,
      gap: theme.spacing(0.5),
      ...commonStyles.mt(1),
    },
    emptyCell: {
      // Empty cell for alignment
    },
    columnLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
  };
};

