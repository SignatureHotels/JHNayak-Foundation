import { useTheme } from '@mui/material';
import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioValueStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.mb(2),
    },
    togglesContainer: {
      alignItems: 'center',
    },
    switch: {
      '& .MuiSwitch-switchBase.Mui-checked': {
        color: themeColors.white,
      },
      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
        backgroundColor: themeColors.white,
      },
      '& .MuiSwitch-track': {
        backgroundColor: themeColors.grey1,
      },
    },
    switchLabel: {
      margin: 0,
      '& .MuiFormControlLabel-label': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize,
        marginLeft: 1,
      },
    },
  };
};

export const usePortfolioValueChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
    },
    headerContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      ...commonStyles.mb(2),
    },
    title: {
      color: themeColors.white,
      fontWeight: 600,
    },
    togglesContainer: {
      alignItems: 'center',
    },
    switch: {
      '& .MuiSwitch-switchBase.Mui-checked': {
        color: themeColors.white,
      },
      '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
        backgroundColor: themeColors.white,
      },
      '& .MuiSwitch-track': {
        backgroundColor: themeColors.grey1,
      },
    },
    switchLabel: {
      margin: 0,
      '& .MuiFormControlLabel-label': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize,
        marginLeft: 1,
      },
    },
    chartHeight: 430,
    portfolioStrokeColor: themeColors.green,
    portfolioMarkerFill: themeColors.green,
    eventFill: themeColors.warning,
    backgroundColor: themeColors.black,
    errorContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: 430,
    },
    emptyContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: 430,
    },
  };
};
