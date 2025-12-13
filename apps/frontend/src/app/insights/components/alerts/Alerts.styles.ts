import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useAlertsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      width: '100%',
      // Calculate height for: SectionHeader (48px) + Divider (33px) + 3 Alert Cards (~240px) + 2 Dividers (66px) + Container Padding (32px) = ~419px
      // Using theme.spacing(52.5) = 420px to accommodate 3 alert cards
      maxHeight: theme.spacing(92), // 420px - fits exactly 3 alert cards
      overflowY: 'auto',
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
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
      },
    },
    divider: {
      height: theme.spacing(0.125),
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BORDER_DEFAULT),
      ...commonStyles.my(2),
    },
    alertsList: {
      ...commonStyles.flexColumnGap(0),
    },
  };
};

export const useAlertCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    alertItem: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.paddingY(1.5),
      
    },
    alertHeader: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    priorityContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    priorityDot: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
    },
    getPriorityDot: (priorityColor: string) => ({
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      backgroundColor: priorityColor,
    }),
    priorityText: {
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    getPriorityText: (priorityColor: string) => ({
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      color: priorityColor,
    }),
    source: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    headline: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1.5,
      ...commonStyles.mb(1),
    },
    alertFooter: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
    },
    date: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
  };
};
