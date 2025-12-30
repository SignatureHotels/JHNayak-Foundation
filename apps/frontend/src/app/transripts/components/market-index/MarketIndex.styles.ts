import { themeColors } from '../../../../theme/palette';

export const useMarketIndexStyles = () => {
    return {
        container: {
            display: 'flex',
            gap: 6,
            marginRight: 4,
            alignItems: 'center',
        },
        indexWrapper: {
            textAlign: 'center',
            minWidth: '80px',
        },
        label: {
            color: themeColors.textSecondary,
            fontSize: '12px',
            fontFamily: 'Inter',
            fontWeight: 500,
            marginBottom: '4px',
            textTransform: 'none' as const,
        },
        value: {
            fontSize: '16px',
            fontFamily: 'Inter',
            fontWeight: 600,
        },
    };
};
