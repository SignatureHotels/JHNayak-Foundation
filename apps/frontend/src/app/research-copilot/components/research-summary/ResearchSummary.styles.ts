import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { CHART_COLORS } from '../../utils/constants';

export const useResearchSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexColumnGap(0),
      height: '100%',
      minHeight: 0,
    },
    iconGroup: {
      ...commonStyles.flexRowGap(1),
      justifyContent: 'flex-end',
      ...commonStyles.mb(2),
    },
    iconButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      width: theme.spacing(3),
      height: theme.spacing(3),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    iconColor: themeColors.white,
    shareText: {
      color: themeColors.white,
      cursor: 'pointer',
      marginRight: theme.spacing(2),
      fontSize: '0.875rem',
    },
    downloadButton: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      marginRight: theme.spacing(1),
      height: theme.spacing(4),
      padding: theme.spacing(0, 2),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
        opacity: 0.9,
      },
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    headerTitle: {
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h5"
      color: themeColors.white,
    },
    pencilIconButton: {
      color: themeColors.black,
      ...commonStyles.padding(0.5),
      width: theme.spacing(4),
      height: theme.spacing(4),
      ...commonStyles.backgroundColor(themeColors.white),
      borderRadius: '50%',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.white),
        opacity: 0.9,
      },
    },
    pencilIconColor: themeColors.black,
    content: {
      flex: 1,
      overflowY: 'auto',
      ...commonStyles.paddingRight(1),
      '&::-webkit-scrollbar': {
        width: '6px',
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        borderRadius: '3px',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
      },
    },
    executiveSummary: {
      ...commonStyles.mb(3),
    },
    summaryText: {
      ...commonStyles.mb(1),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
      color: themeColors.white,
    },
    list: {
      ...commonStyles.my(1),
      ...commonStyles.paddingLeft(3),
      listStyleType: 'disc',
      '& li': {
        ...commonStyles.mb(0.5),
        '&::marker': {
          color: themeColors.white,
        },
      },
    },
    listItemText: {
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      color: themeColors.white,
    },
    paragraph: {
      ...commonStyles.mt(2),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      color: themeColors.white,
    },
    aiSuggestionBox: {
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(2),
      ...commonStyles.mb(3),
    },
    aiSuggestionLabel: {
      ...commonStyles.mb(1),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="subtitle2"
      color: themeColors.black,
    },
    aiSuggestionText: {
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      color: themeColors.black,
    },
    pdfContainer: {
      width: '100%',
      height: '100%',
      flex: 1,
      ...commonStyles.mt(2),
      borderRadius: theme.spacing(1),
      overflow: 'hidden',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    pdfIframe: {
      width: '100%',
      height: '100%',
      border: 'none',
      backgroundColor: themeColors.white,
    },
  };
};

export const useGrowthChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.mt(3),
    },
    title: {
      ...commonStyles.mb(2),
    },
    chartWrapper: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignEnd,
      width: '100%',
      maxWidth: '100%',
      ...commonStyles.mb(4), // Space for year labels
    },
    yAxis: {
      ...commonStyles.flexColumnGap(0),
      justifyContent: 'space-between',
      height: theme.spacing(30), // 240px
      ...commonStyles.paddingBottom(0),
      minWidth: theme.spacing(4),
    },
    yAxisLabel: {
      color: themeColors.white,
      textAlign: 'right' as const,
      ...commonStyles.paddingRight(1),
    },
    chartContainer: {
      position: 'relative' as const,
      height: theme.spacing(30), // 240px
      ...commonStyles.paddingY(0),
      ...commonStyles.paddingX(0),
      flex: 1,
      minWidth: theme.spacing(37.5),
    },
    gridLines: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
    },
    getGridLine: (position: number) => ({
      position: 'absolute' as const,
      top: `${position}%`,
      left: 0,
      right: 0,
      height: theme.spacing(0.125), // 1px
      borderTop: `1px dashed ${alpha(themeColors.white, 0.2)}`,
    }),
    barsContainer: {
      position: 'relative' as const,
      ...commonStyles.flexRowGap(2.5),
      ...commonStyles.flexAlignEnd,
      height: '100%',
      width: '100%',
      zIndex: 1,
    },
    barWrapper: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      height: '100%',
      justifyContent: 'flex-end',
      width: theme.spacing(6), // 48px (Reduced from 60px)
      position: 'relative' as const,
    },
    getBar: (height: number) => ({
      width: '100%',
      height: `${height}%`,
      ...commonStyles.backgroundColor(CHART_COLORS.primary),
      ...commonStyles.borderRadius(0.5),
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      minHeight: theme.spacing(2.5), // 20px
      transition: 'height 0.3s ease',
    }),
    valueLabel: {
      color: themeColors.white,
      position: 'absolute' as const,
      ...commonStyles.mb(0.5),
      whiteSpace: 'nowrap' as const,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
      // Note: Using smaller fontSize for chart labels, handled by Typography
    },
    getValueLabelPosition: (labelPosition: number) => ({
      bottom: `${labelPosition}%`,
    }),
    yearLabel: {
      ...commonStyles.mt(0.5),
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
      // Note: Using smaller fontSize for chart labels, handled by Typography
    },
    titleText: {
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h5"
      color: themeColors.white,
    },
  };
};
