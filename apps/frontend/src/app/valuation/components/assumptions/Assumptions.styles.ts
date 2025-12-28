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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h4"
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
    readOnlyValue: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
    subLabel: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
      lineHeight: 1.5,
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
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
        // fontSize and fontFamily handled by Typography (for TextField input)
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    readOnlyCard: {
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1.25),
      //border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      display: 'flex',
      alignItems: 'center',
      minHeight: '26px', // Match TextField height
      '&:hover': {
        borderColor: alpha(themeColors.white, 0.2),
      },
    },
    readOnlyCardValue: {
      color: themeColors.white,
      fontWeight: '500',
    },
    calculateButton: {
      width: '100%',
      backgroundColor: COMPONENT_COLORS.PRICE_POSITIVE,
      color: themeColors.black,

      fontWeight: 'bold',
      textTransform: 'uppercase',

      marginTop: theme.spacing(3),
      ...commonStyles.paddingY(1.5), // Taller button
      '&:hover': {
        backgroundColor: alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.8),
      },
    },
  };
};

