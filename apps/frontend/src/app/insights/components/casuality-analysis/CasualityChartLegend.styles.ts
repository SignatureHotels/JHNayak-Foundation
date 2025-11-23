import { useTheme } from '@mui/material';
import {
  ChartConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCasualityChartLegendStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(1),
      flexWrap: 'wrap' as const,
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendLine: {
      width: theme.spacing(2.5),
      height: '2px',
    },
    legendLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    legendLineCausality1: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
    },
    legendLineCausality2: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
    },
    legendLineCausality3: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_3_COLOR,
    },
    checkbox: {
      color: themeColors.white,
      '&.Mui-checked': {
        color: themeColors.white,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(0.5),
      },
      '&.Mui-checked .MuiSvgIcon-root': {
        backgroundColor: themeColors.white,
        color: themeColors.black,
      },
    },
    checkboxLabel: {
      '& .MuiFormControlLabel-label': {
        color: themeColors.white,
        fontSize: (theme.typography.body2.fontSize || '14px') as string,
        fontWeight: (theme.typography.body2.fontWeight || 400) as number,
        fontFamily: theme.typography.fontFamily,
      },
    },
  };
};

