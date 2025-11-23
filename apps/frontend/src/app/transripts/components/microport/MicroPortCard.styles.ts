import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useMicroPortCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    getReportCard: (isSelected: boolean) => ({
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
      cursor: 'pointer',
      border: isSelected
        ? `1px solid ${COMPONENT_COLORS.SELECTED_BORDER}`
        : `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      '&:hover': {
        border: `1px solid ${COMPONENT_COLORS.BORDER_HOVER}`,
      },
    }),
    reportContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    getQuarterIcon: (color: string) => ({
      width: theme.spacing(5),
      height: theme.spacing(5),
      borderRadius: '50%',
      backgroundColor: color,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    }),
    quarterText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
      lineHeight: 1,
    },
    reportText: {
      ...commonStyles.flexColumnGap(0.5),
      flex: 1,
    },
    getReportTitle: (isSelected: boolean) => ({
      color: isSelected
        ? COMPONENT_COLORS.SELECTED_TEXT
        : COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      lineHeight: 1.5,
    }),
    reportDate: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.5,
    },
  };
};

