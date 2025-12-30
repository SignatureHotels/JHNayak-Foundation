import { Box, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useMarketIndexStyles } from './MarketIndex.styles';
import { useMarketIndexes } from '../../../../api-hooks/transcripts/useMarketIndexes';

const MarketIndex = () => {
    const styles = useMarketIndexStyles();
    const { data: indices, isLoading } = useMarketIndexes();

    if (isLoading || !indices || indices.length === 0) {
        return null;
    }

    return (
        <Box sx={styles.container}>
            {indices.map((index) => {
                const change = typeof index.change_percent === 'string'
                    ? parseFloat(index.change_percent)
                    : (index.change_percent ?? 0);

                return (
                    <Box key={index.index_id} sx={styles.indexWrapper}>
                        <Typography sx={styles.label}>
                            {index.index_name}
                        </Typography>
                        <Typography
                            sx={{
                                ...styles.value,
                                color: change >= 0 ? themeColors.green : themeColors.red,
                            }}
                        >
                            {change > 0 ? '+' : ''}
                            {change.toFixed(2)}%
                        </Typography>
                    </Box>
                );
            })}
        </Box>
    );
};

export default MarketIndex;
