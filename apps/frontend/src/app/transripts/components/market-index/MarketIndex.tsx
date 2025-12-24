import { Box, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useMarketIndexStyles } from './MarketIndex.styles';

const INDICES = [
    { name: 'Dow Jones', change: -0.54 },
    { name: 'S&P 500', change: -1.19 },
    { name: 'Nasdaq', change: -2.03 },
];

const MarketIndex = () => {
    const styles = useMarketIndexStyles();

    return (
        <Box sx={styles.container}>
            {INDICES.map((index) => (
                <Box key={index.name} sx={styles.indexWrapper}>
                    <Typography sx={styles.label}>
                        {index.name}
                    </Typography>
                    <Typography
                        sx={{
                            ...styles.value,
                            color: index.change >= 0 ? themeColors.green : themeColors.red,
                        }}
                    >
                        {index.change > 0 ? '+' : ''}
                        {index.change.toFixed(2)}%
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

export default MarketIndex;
