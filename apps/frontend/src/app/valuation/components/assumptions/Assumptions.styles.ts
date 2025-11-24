import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAssumptionsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(3),
      display: 'flex',
      flexDirection: 'column',
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight as number,
      lineHeight: 1.25,
      ...commonStyles.mb(3),
    },
    readOnlyMetricsContainer: {
      ...commonStyles.flexRowGap(4),
      ...commonStyles.mb(4),
    },
    readOnlyMetric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    readOnlyLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
    },
    readOnlyValue: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      lineHeight: 1.5,
    },
    assumptionsContainer: {
      ...commonStyles.flexColumnGap(3),
    },
    assumptionField: {
      ...commonStyles.flexColumnGap(1),
    },
    labelContainer: {
      ...commonStyles.flexColumnGap(0.25),
    },
    label: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
    },
    subLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.5,
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.5,
    },
    textField: {
      flex: 1,
      '& .MuiOutlinedInput-root': {
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(0.75),
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.3),
        },
      },
      '& .MuiInputBase-input': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize as string,
        fontFamily: theme.typography.fontFamily,
        ...commonStyles.paddingY(1.25),
        ...commonStyles.paddingX(1.5),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.5),
          opacity: 1,
        },
      },
    },
    currencyPrefix: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mr(0.5),
    },
    validationIndicator: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    checkIcon: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    percentageSymbol: {
      color: COMPONENT_COLORS.PRICE_POSITIVE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

