import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useInsightsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.grey2),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(3),
      ...commonStyles.mb(0.5),
      ...commonStyles.paddingTop(2),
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
        color: themeColors.white,
      },
    },
    title: {
      color: themeColors.white,
      fontSize: (theme.typography.h4.fontSize || '20px') as string,
      fontWeight: (theme.typography.h4.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.25,
      position: 'relative' as const,
      ...commonStyles.paddingBottom(0.5),
      '&::after': {
        content: '""',
        position: 'absolute' as const,
        bottom: 0,
        left: 0,
        right: 0,
        height: '2px',
        backgroundColor: COMPONENT_COLORS.ACCENT_BLUE,
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      maxWidth: theme.spacing(50),
      justifyContent: 'flex-end',
    },
  };
};

