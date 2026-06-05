import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useGlobalSearchOverlayStyles = () => {
    const theme = useTheme();
    const commonStyles = useCommonStyles();

    return {
        overlayContainer: {
            position: 'absolute' as const,
            top: '100%',
            left: 0,
            right: 0,
            backgroundColor: themeColors.black,
            zIndex: 1300, // High z-index to sit on top
            padding: `${theme.spacing(3)} ${theme.spacing(5)}`,
            borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
            boxShadow: '0px 10px 20px rgba(0,0,0,0.5)',
            maxHeight: '80vh',
            minHeight: '400px',
            overflowY: 'auto' as const,
            boxSizing: 'border-box' as const,
            '&::-webkit-scrollbar': {
                width: '8px',
            },
            '&::-webkit-scrollbar-track': {
                background: 'transparent',
            },
            '&::-webkit-scrollbar-thumb': {
                background: alpha(themeColors.white, 0.1),
                borderRadius: '4px',
                '&:hover': {
                    background: alpha(themeColors.white, 0.2),
                },
            },
        },
        sectionTitle: {
            ...theme.typography.body1,
            color: themeColors.textSecondary,
            marginBottom: theme.spacing(2),
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacing(1),
        },
        recentContainer: {
            display: 'flex',
            flexWrap: 'wrap' as const,
            gap: theme.spacing(1.5),
            marginBottom: theme.spacing(4),
        },
        recentChip: {
            backgroundColor: themeColors.grey3,
            borderRadius: theme.spacing(1),
            padding: `${theme.spacing(0.75)} ${theme.spacing(2)}`,
            color: themeColors.white,
            cursor: 'pointer',
            fontSize: '0.875rem',
            transition: 'background-color 0.2s',
            '&:hover': {
                backgroundColor: alpha(themeColors.white, 0.2),
            },
        },
        recommendationsGrid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: theme.spacing(2),
        },
        emptyState: {
            gridColumn: '1 / -1',
            minHeight: theme.spacing(18),
            border: `1px solid ${alpha(themeColors.white, 0.12)}`,
            borderRadius: theme.spacing(1),
            display: 'flex',
            flexDirection: 'column' as const,
            alignItems: 'center',
            justifyContent: 'center',
            padding: theme.spacing(3),
            backgroundColor: alpha(themeColors.white, 0.02),
            textAlign: 'center' as const,
        },
        emptyTitle: {
            ...theme.typography.subtitle1,
            color: themeColors.white,
            marginBottom: theme.spacing(0.5),
        },
        emptyDescription: {
            ...theme.typography.body2,
            color: themeColors.textSecondary,
        },
        cardRoot: {
            backgroundColor: themeColors.black,
            border: `1px solid ${themeColors.grey2}`,
            borderRadius: theme.spacing(1.5),
            padding: theme.spacing(2),
            cursor: 'pointer',
            transition: 'transform 0.2s, background-color 0.2s, border-color 0.2s',
            '&:hover': {
                backgroundColor: themeColors.grey1,
                borderColor: themeColors.lightBlue,
                transform: 'translateY(-2px)',
            },
        },
        cardHeader: {
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: theme.spacing(2),
        },
        cardTitle: {
            ...theme.typography.h6,
            fontSize: '1.125rem',
            color: themeColors.white,
            marginBottom: theme.spacing(0.5),
        },
        cardSubtitle: {
            ...theme.typography.subtitle2,
            color: themeColors.textSecondary,
            fontSize: '0.75rem',
        },
        changeBadge: (value: number) => {
            const isPositive = value > 0;
            const isNegative = value < 0;
            const isNeutral = value === 0;

            return {
                display: 'flex',
                alignItems: 'center',
                padding: `${theme.spacing(0.25)} ${theme.spacing(1)}`,
                borderRadius: theme.spacing(0.5),
                backgroundColor: isPositive
                    ? 'rgba(76, 175, 80, 0.1)'
                    : isNegative
                        ? 'rgba(255, 82, 82, 0.1)'
                        : 'rgba(255, 255, 255, 0.1)',
                color: isPositive
                    ? themeColors.green
                    : isNegative
                        ? '#FF5252'
                        : themeColors.white,
                fontSize: '0.75rem',
                fontWeight: 'bold',
            };
        },
        cardBottom: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        price: {
            ...theme.typography.h5,
            fontSize: '1rem',
            color: themeColors.white,
        },
        arrowIcon: {
            color: themeColors.white,
        },
    };
};
