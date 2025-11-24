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
    },
    title: {
      color: themeColors.white,
    },
    iconColor: themeColors.white,
    headerActions: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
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
    tableContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      maxHeight: 'calc(90vh - 200px)',
      overflowY: 'auto',
      '&::-webkit-scrollbar': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: themeColors.black,
        ...commonStyles.borderRadius(0.5),
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: themeColors.grey2,
        ...commonStyles.borderRadius(0.5),
        '&:hover': {
          backgroundColor: alpha(themeColors.white, 0.2),
        },
      },
    },
    table: {
      backgroundColor: 'transparent',
      '& .MuiTableCell-root': {
        borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      },
    },
    headerRow: {
      '&:hover': {
        backgroundColor: 'transparent',
      },
    },
    metricHeaderCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
    metricHeaderText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    companyHeaderCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
      borderBottom: `2px solid ${themeColors.lightBlue}`,
      borderRadius: 0,
    },
    companyHeaderText: {
      color: themeColors.lightBlue,
      fontWeight: theme.typography.button.fontWeight as number,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
    },
    industryHeaderCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
    industryHeaderText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

export const useCompareStocksTableRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    bodyRow: {
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
      '&:last-child td': {
        borderBottom: 'none',
      },
    },
    metricCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
    },
    metricText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    valueCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    valueText: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    noDataText: {
      color: alpha(themeColors.white, 0.5),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    industryCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
    },
    industryText: {
      color: alpha(themeColors.white, 0.6),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};
