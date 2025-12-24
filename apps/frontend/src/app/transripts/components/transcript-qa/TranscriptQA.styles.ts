import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useTranscriptQAStyles = () => {
    const theme = useTheme();
    const commonStyles = useCommonStyles();

    return {
        container: {
            ...commonStyles.flexColumnGap(2),
            width: '100%',
        },
        accordion: {
            backgroundColor: 'transparent !important',
            backgroundImage: 'none !important',
            boxShadow: 'none',
            borderBottom: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
            '&:before': {
                display: 'none',
            },
            '&.Mui-expanded': {
                margin: 0,
            },
        },
        summary: {
            backgroundColor: 'transparent',
            padding: commonStyles.paddingY(2.5),
            paddingLeft: 0,
            paddingRight: 0,
            '& .MuiAccordionSummary-content': {
                margin: 0,
                '&.Mui-expanded': {
                    margin: 0,
                },
            },
        },
        questionText: {
            color: COMPONENT_COLORS.TEXT_WHITE,
            fontSize: theme.typography.body1.fontSize as string,
            fontFamily: theme.typography.fontFamily,
            fontWeight: 500,
        },
        details: {
            padding: 0,
            paddingBottom: theme.spacing(3),
            ...commonStyles.flexColumnGap(2),
        },
        answerText: {
            color: COMPONENT_COLORS.TEXT_WHITE_70,
            fontSize: theme.typography.body2.fontSize as string,
            fontFamily: theme.typography.fontFamily,
            lineHeight: 1.6,
        },
        playerContainer: {
            // Reusing or adapting styles for the mini player if needed
            width: '100%',
            backgroundColor: 'transparent',
        }
    };
};
