import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useChartModalStyles = () => {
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
      maxWidth: '95vw',
      maxHeight: '85vh',
      width: '95vw',
      height: '85vh',
      margin: theme.spacing(7.5),
      
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      padding: 0,
      width: '100%',
      height: '100%',
      position: 'relative',
      overflow: 'hidden', // Prevent DialogContent from showing scrollbars (chartContainer handles scrolling)
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: themeColors.black,
    },
    header: (centered = false) => ({
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: centered ? 'center' : 'space-between',
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
      backgroundColor: themeColors.black,
      position: 'relative',
    }),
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
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
    },
    closeButton: {
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      position: 'absolute',
      right: theme.spacing(3),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    ratioFilterContainer: {
      ...commonStyles.flexRowGap(2),
      flexWrap: 'wrap',
      justifyContent: 'center',
      width: '100%',
    },
    ratioFilterButton: (active: boolean) => ({
      cursor: 'pointer',
      border: `1px solid ${
        active ? themeColors.lightBlue : alpha(themeColors.white, 0.3)
      }`,
      color: active ? themeColors.lightBlue : themeColors.white,
      borderRadius: theme.spacing(1.5),
      padding: theme.spacing(1, 1.5),
      backgroundColor: active ? alpha(themeColors.lightBlue, 0.08) : 'transparent',
      fontWeight: active ? 600 : 400,
      transition: 'all 0.15s ease-in-out',
    }),
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(3),
      paddingRight: theme.spacing(8),
      paddingBottom: theme.spacing(2),
      overflowX: 'auto', // Enable horizontal scrolling
      overflowY: 'auto', // Enable vertical scrolling if needed
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignStart,
      justifyContent: 'stretch',
      backgroundColor: themeColors.black,
      // Smooth scrolling behavior
      scrollBehavior: 'smooth',
      // Allow chart to be wider than container
      '& > *': {
        minWidth: '100%', // Minimum width is container width
        width: 'auto', // Allow chart to expand beyond container
        height: '100%',
        flex: '0 0 auto', // Don't shrink, allow natural width
        minHeight: 0,
        paddingRight: theme.spacing(2),
      },
      // Custom scrollbar styling for better visibility
      '&::-webkit-scrollbar': {
        width: theme.spacing(1.5),
        height: theme.spacing(1.5),
      },
      '&::-webkit-scrollbar-track': {
        background: alpha(themeColors.white, 0.05),
        ...commonStyles.borderRadius(0.5),
      },
      '&::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.3),
        ...commonStyles.borderRadius(0.5),
        '&:hover': {
          background: alpha(themeColors.white, 0.4),
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.3)} ${alpha(themeColors.white, 0.05)}`,
    },
  };
};

