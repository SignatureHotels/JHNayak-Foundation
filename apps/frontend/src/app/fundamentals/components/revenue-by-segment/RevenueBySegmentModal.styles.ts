import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useRevenueBySegmentModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
    },
    dialogPaper: {
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(2),
      padding: 0,
      overflow: 'hidden',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      maxWidth: '85vw',
      maxHeight: '85vh',
      width: '85vw',
      height: '85vh',
      margin: theme.spacing(7.5),
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      padding: 0,
      width: '100%',
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: themeColors.black,
    },
    header: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
    },
    yearSelect: {
      minWidth: theme.spacing(12),
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.3),
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.5),
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: themeColors.lightBlue,
      },
      '& .MuiSelect-select': {
        color: themeColors.white,
        padding: theme.spacing(1, 2),
        // fontSize handled by Typography variant="body2"
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
      },
    },
    closeButton: {
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(3),
      overflow: 'hidden',
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignStart,
      justifyContent: 'stretch',
      '& > *': {
        width: '100%',
        height: '100%',
        flex: 1,
        minHeight: 0,
      },
      '&::-webkit-scrollbar': {
        width: theme.spacing(1),
        height: theme.spacing(1),
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        ...commonStyles.borderRadius(0.5),
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      padding: theme.spacing(2, 3),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
      flexWrap: 'wrap',
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendDot: (color: string) => ({
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      backgroundColor: color,
      flexShrink: 0,
    }),
    legendText: {
      color: alpha(themeColors.white, 0.7),
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      whiteSpace: 'nowrap',
    },
    growthContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      padding: theme.spacing(1, 3, 2, 3),
      flexShrink: 0,
      flexWrap: 'wrap',
    },
    growthButton: {
      backgroundColor: alpha(themeColors.green, 0.1),
      border: `1px solid ${alpha(themeColors.green, 0.3)}`,
      borderRadius: theme.spacing(0.75),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)}`,
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minWidth: 'auto',
    },
    growthText: {
      color: themeColors.green,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      whiteSpace: 'nowrap',
    },
  };
};

