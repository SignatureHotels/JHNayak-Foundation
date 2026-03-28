import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useHorizontalNavStyles = () => {
    const theme = useTheme();
    const commonStyles = useCommonStyles();

    return {
        root: {
            ...commonStyles.paddingY(2),
            borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
            marginBottom: theme.spacing(3),
        },
        stack: {
            overflowX: 'auto',
            '&::-webkit-scrollbar': {
                display: 'none',
            },
            msOverflowStyle: 'none',
            scrollbarWidth: 'none',
        },
        navButton: (isSelected: boolean) => ({
            ...commonStyles.paddingX(2),
            ...commonStyles.paddingY(1),
            ...commonStyles.borderRadius(25),
            textTransform: 'none',
            backgroundColor: isSelected ? alpha(themeColors.lightBlue, 0.2) : 'transparent',
            border: `1px solid ${isSelected ? themeColors.lightBlue : 'transparent'}`,
            '&:hover': {
                backgroundColor: alpha(themeColors.lightBlue, 0.1),
            },
            minWidth: 'fit-content',
        }),
        label: (isSelected: boolean) => ({
            color: isSelected ? themeColors.lightBlue : themeColors.textSecondary,
            fontWeight: isSelected ? 600 : 400,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
        }),
        editIcon: {
            marginLeft: theme.spacing(1),
            color: themeColors.textSecondary,
        },
    };
};
