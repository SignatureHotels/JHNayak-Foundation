import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useBaseCombinationChartStyles = () => {
    const theme = useTheme();
    const commonStyles = useCommonStyles();

    return {
        container: {
            width: '100%',
            height: '100%',
            ...commonStyles.flexColumnGap(0),
            boxSizing: 'border-box',
        },
        header: {
            ...commonStyles.flexRowGap(0),
            ...commonStyles.flexJustifyBetween,
            ...commonStyles.flexAlignCenter,
            padding: theme.spacing(0),
            ...commonStyles.paddingBottom(0.5),
            flexShrink: 0,
            borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
        },
        title: {
            color: themeColors.white,
            // fontSize and fontWeight handled by Typography variant="h5"
            lineHeight: 1.25,
        },
        valueInfo: {
            ...commonStyles.flexRowGap(1),
            ...commonStyles.flexAlignCenter,
            ...commonStyles.mr(4), // Add right margin to make room for expand icon
        },
        valueText: {
            color: themeColors.white,
            // fontSize and fontWeight handled by Typography variant="h5"
            lineHeight: 1.25,
        },
        valueChange: {
            color: themeColors.green,
            // fontSize and fontWeight handled by Typography variant="body2"
            lineHeight: 1.25,
        },
        valueChangeNegative: {
            color: themeColors.red,
            // fontSize and fontWeight handled by Typography variant="body2"
            lineHeight: 1.25,
        },
        chartContainer: {
            width: '100%',
            flex: 1,
            minHeight: 0,
            ...commonStyles.flexAlignCenter,
            justifyContent: 'stretch',
            padding: theme.spacing(1, 0),
            '& > div': {
                width: '100%',
                height: '100%',
            },
        },
    };
};
