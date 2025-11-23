import { useTheme } from '@mui/material';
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
      scrollbarWidth: 'none', // Firefox
      msOverflowStyle: 'none', // IE and Edge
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

