import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSummaryHeaderStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      ...commonStyles.backgroundColor(themeColors.grey1),
      borderBottom: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      width: '98%',
      ...commonStyles.mt(2),
    },
    middleSection: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      justifyContent: 'center',
    },
  };
};

