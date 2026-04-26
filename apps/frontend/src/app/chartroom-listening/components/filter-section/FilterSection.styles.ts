import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      padding: theme.spacing(2, 3),
      paddingRight: theme.spacing(2),
    },
    topRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    titleContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h6"
      lineHeight: 1.5,
    },
    rsiTextNextToTitle: {
      color: themeColors.green,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
    bottomRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    filtersContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
      flex: '1 1 auto',
      minWidth: 0,
    },
    filtersContainerModal: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      paddingRight: theme.spacing(5),
    },
    sessionRsiCluster: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    sessionToggleGroup: {
      minWidth: 120,
      '& .MuiOutlinedInput-root': {
        color: themeColors.white,
        backgroundColor: themeColors.grey2,
        borderRadius: theme.spacing(0.5),
        fontSize: '0.75rem',
        height: 32,
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: alpha(themeColors.white, 0.3),
        },
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
      },
    },
    sessionSelect: {
      '& .MuiSelect-select': {
        padding: theme.spacing(0.5, 1.5),
      },
    },
    menuPaper: {
      backgroundColor: themeColors.grey2,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderRadius: theme.spacing(0.5),
      marginTop: theme.spacing(0.5),
      '& .MuiMenuItem-root': {
        fontSize: '0.75rem',
        color: themeColors.white,
        padding: theme.spacing(0.5, 1),
        '&:hover': {
          backgroundColor: alpha(themeColors.white, 0.05),
        },
        '& .MuiCheckbox-root': {
          color: alpha(themeColors.white, 0.3),
          '&.Mui-checked': {
            color: themeColors.green,
          },
        },
      },
    },
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      paddingRight: theme.spacing(5),
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    getLegendLine: (color: string, isDashed: boolean) => ({
      width: theme.spacing(3),
      height: theme.spacing(0.25), // 2px
      backgroundColor: 'transparent',
      borderTop: isDashed
        ? `${theme.spacing(0.25)} dashed ${color}`
        : `${theme.spacing(0.25)} solid ${color}`,
      borderBottom: 'none',
    }),
    legendText: {
      // fontSize and fontWeight handled by Typography variant="body2"
      color: themeColors.white,
    },
    titleWithRSI: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    /** Modal title row: title left, RSI right within the growing title area */
    modalTitleStrip: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flex: '1 1 auto',
      minWidth: 0,
      ...commonStyles.flexJustifyBetween,
    },
    headerRsi: {
      flexShrink: 0,
      paddingRight: theme.spacing(5),
    },
    fullscreenButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
      paddingRight: theme.spacing(5),
    },
    dropdownButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      textTransform: 'none' as const,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(0.5),
      fontSize: '0.75rem',
      padding: `${theme.spacing(0.75)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
        ...commonStyles.ml(0.5),
      },
    },
    menu: {
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(0.5),
        ...commonStyles.mt(0.5),
      },
      '& .MuiList-root': {
        ...commonStyles.padding(0.5),
      },
    },
    getMenuItem: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      ...commonStyles.borderRadius(0.5),
      padding: theme.spacing(1, 1.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    }),
  };
};

