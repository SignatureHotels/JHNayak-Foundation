import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minWidth: 0,
      height: '100%',
      minHeight: 0,
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY1),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.padding(3),
      overflow: 'hidden',
    },
    emptyState: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minHeight: '400px',
    },
    emptyText: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

