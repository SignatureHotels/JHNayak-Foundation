import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCompareStocksModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiDialog-container': {
        alignItems: 'flex-start',
        ...commonStyles.paddingTop(4),
      },
    },
    dialogPaper: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      maxHeight: '90vh',
      ...commonStyles.flexColumnGap(0),
    },
    headerContainer: {
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(1.5),
      ...commonStyles.backgroundColor(themeColors.black),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    titleContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
    },
    titleTextContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    title: {
      color: themeColors.white,
    },
    iconColor: themeColors.white,
    headerActions: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    searchControls: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      marginLeft: theme.spacing(2),
      flexWrap: 'wrap' as const,
    },
    tickerInput: {
      width: {
        xs: 200,
        md: 260,
      },
      '& .MuiOutlinedInput-root': {
        height: 40,
        backgroundColor: alpha(themeColors.white, 0.04),
        borderRadius: theme.spacing(1),
        color: themeColors.white,
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.18),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.lightBlue, 0.7),
        },
        '&.Mui-focused fieldset': {
          borderColor: themeColors.lightBlue,
        },
      },
      '& input': {
        color: themeColors.white,
      },
      '& input::placeholder': {
        color: alpha(themeColors.white, 0.7),
        opacity: 1,
      },
    },
    compareActionButton: {
      height: 40,
      minWidth: 96,
      textTransform: 'none' as const,
      fontWeight: theme.typography.button.fontWeight,
      borderRadius: theme.spacing(1),
    },
    downloadButton: {
      backgroundColor: 'transparent',
      color: themeColors.lightBlue,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${themeColors.lightBlue}`,
      textTransform: 'none' as const,
      ...commonStyles.flexRowGap(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
      '& svg': {
        color: themeColors.lightBlue,
      },
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    content: {
      ...commonStyles.paddingX(3),
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.paddingTop(2),
      ...commonStyles.paddingBottom(3),
      flex: 1,
      overflow: 'auto',
    },
    errorText: {
      marginBottom: theme.spacing(1.5),
    },
    gridContainer: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
    },
    gridContainerStyle: {
      height: 'calc(90vh - 200px)',
      width: '100%',
      },
    gridHeight: 'calc(90vh - 200px)',
    agGridCustomStyles: `
      .compare-stocks-centered-header .ag-header-cell-label {
        justify-content: center;
      }
      .compare-stocks-centered-header .ag-header-cell-text {
        text-align: center;
      }
    `,
    metricHeaderCell: {
      color: themeColors.white,
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      paddingBottom: theme.spacing(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
    companyHeaderCell: {
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      paddingBottom: theme.spacing(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
      borderBottom: `2px solid ${themeColors.lightBlue}`,
      borderRadius: 0,
      color: themeColors.lightBlue,
      textAlign: 'center' as const,
      fontWeight: theme.typography.button.fontWeight as number,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
    },
    industryHeaderCell: {
      color: themeColors.white,
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      paddingBottom: theme.spacing(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
      textAlign: 'center' as const,
    },
  };
};

export const useCompareStocksGridStyles = () => {
  const theme = useTheme();

  return {
    metricCell: {
      color: themeColors.white,
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      paddingBottom: theme.spacing(1.5),
      whiteSpace: 'nowrap' as const,
    },
    metricText: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    valueCell: {
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      paddingBottom: theme.spacing(1.5),
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    valueText: {
      color: themeColors.green,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    noDataText: {
      color: alpha(themeColors.white, 0.5),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    industryCell: {
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      paddingBottom: theme.spacing(1.5),
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    industryText: {
      color: alpha(themeColors.white, 0.6),
      textAlign: 'center' as const,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
  };
};
