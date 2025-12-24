import { themeColors } from '../../../../theme/palette';

export const useMarketIndexStyles = () => {
    return {
        container: {
            display: 'flex',
            gap: 4,
            marginRight: 4,
        },
        indexWrapper: {
            textAlign: 'center',
        },
        label: {
            color: themeColors.textSecondary,
            fontSize: '14px',
            fontFamily: 'Inter',
            fontWeight: 500,
            marginBottom: '4px',
        },
        value: {
            fontSize: '16px',
            fontFamily: 'Inter',
            fontWeight: 600,
        },
    };
};
