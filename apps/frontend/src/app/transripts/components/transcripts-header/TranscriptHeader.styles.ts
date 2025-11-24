import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSectionHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      backgroundColor: themeColors.grey2,
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(3),
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      flexShrink: 0,
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      '& svg': {
        color: COMPONENT_COLORS.TEXT_WHITE,
      },
    },
    title: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h4.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight as number,
      lineHeight: 1.25,
    },
    centerSection: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      justifyContent: 'flex-end',
      minWidth: 0,
      ...commonStyles.mr(2),
    },
    indexItem: {
      ...commonStyles.flexColumnGap(0.25),
      ...commonStyles.flexAlignStart,
    },
    indexName: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.5,
    },
    indexChange: {
      color: COMPONENT_COLORS.PRICE_RED,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.5,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      marginLeft: 'auto',
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
    },
  };
};

