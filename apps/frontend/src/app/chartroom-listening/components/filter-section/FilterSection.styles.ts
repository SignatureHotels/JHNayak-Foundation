import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
    },
    filtersContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      padding: theme.spacing(1.5, 2),
    },
    dropdownButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      textTransform: 'none' as const,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(0.5),
      padding: `${theme.spacing(0.75)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
        ...commonStyles.ml(0.5),
      },
    },
    menu: {
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(0.5),
        ...commonStyles.mt(0.5),
      },
      '& .MuiList-root': {
        ...commonStyles.padding(0.5),
      },
    },
    getMenuItem: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (isSelected
        ? theme.typography.button.fontWeight || 500
        : theme.typography.body2.fontWeight || 400) as number,
      ...commonStyles.borderRadius(0.5),
      padding: theme.spacing(1, 1.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    }),
  };
};

