import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useTranscriptQAStyles = () => {
    const theme = useTheme();
    const commonStyles = useCommonStyles();

    return {
        container: {
            ...commonStyles.flexColumnGap(2),
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
        },
        // Container for scrollable content
        contentSection: {
            ...commonStyles.flexColumnGap(2),
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            paddingRight: theme.spacing(1),
            '&::-webkit-scrollbar': {
                width: '6px',
            },
            '&::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
                background: COMPONENT_COLORS.TEXT_WHITE,
                borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
                background: alpha(COMPONENT_COLORS.TEXT_WHITE, 0.8),
            },
        },
    };
};
