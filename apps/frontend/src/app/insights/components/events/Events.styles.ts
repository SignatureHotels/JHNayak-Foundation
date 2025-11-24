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
      maxHeight: '880px',
      overflowY: 'auto',
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.mt(3),
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      scrollbarWidth: 'none' as const, // Firefox
      msOverflowStyle: 'none' as const, // IE and Edge
    },
    divider: {
      height: '1px',
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BORDER_DEFAULT),
      ...commonStyles.my(2),
    },
    eventsList: {
      ...commonStyles.flexColumnGap(2),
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
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mb(1),
    },
    headline: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.5,
      ...commonStyles.mb(1),
      flex: 1,
    },
    dateTime: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      alignSelf: 'flex-end',
      marginTop: 'auto',
    },
  };
};
