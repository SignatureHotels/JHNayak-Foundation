import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useSummarySectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    section: {
      ...commonStyles.flexColumnGap(2),
    },
    sectionHeading: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
      lineHeight: 1.5,
      ...commonStyles.mb(0.5),
    },
    pointsList: {
      ...commonStyles.flexColumnGap(1.5),
    },
  };
};

