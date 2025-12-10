import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useEventsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      width: '100%',
      maxHeight: theme.spacing(110),
      overflowY: 'auto',
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.mt(3),
      boxSizing: 'border-box' as const,
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      scrollbarWidth: 'none' as const, // Firefox
      msOverflowStyle: 'none' as const, // IE and Edge
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
        maxHeight: 'none',
        height: 'auto',
        ...commonStyles.mt(2),
      },
    },
    divider: {
      height: theme.spacing(0.125),
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BORDER_DEFAULT),
      ...commonStyles.my(2),
    },
    eventsList: {
      ...commonStyles.flexColumnGap(2),
    },
    statusText: {
      color: alpha(themeColors.white, 0.7),
      textAlign: 'left' as const,
    },
  };
};

export const useEventCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    eventItem: {
      ...commonStyles.flexColumnGap(0),
      position: 'relative' as const,
      minHeight: theme.spacing(10),
    },
    source: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      ...commonStyles.mb(1),
    },
    headline: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1.5,
      ...commonStyles.mb(1),
      flex: 1,
    },
    dateTime: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      alignSelf: 'flex-end',
      marginTop: 'auto',
    },
  };
};
