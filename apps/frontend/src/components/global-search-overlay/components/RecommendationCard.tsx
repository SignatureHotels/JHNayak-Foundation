import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiArrowTopRight, mdiArrowUp, mdiArrowDown } from '@mdi/js';
import { useGlobalSearchOverlayStyles } from '../GlobalSearchOverlay.styles';
import CardLayout from '../../card-layout/CardLayout';

interface RecommendationCardProps {
    ticker: string;
    name: string;
    price: string;
    changePercent: number;
    percentDecimals?: number;
    onClick: () => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
    ticker,
    name,
    price,
    changePercent,
    percentDecimals = 2,
    onClick,
}) => {
    const styles = useGlobalSearchOverlayStyles();

    return (
        <CardLayout
            variant="black"
            sx={styles.cardRoot}
            onClick={onClick}
        >
            <Box sx={styles.cardHeader}>
                <Box>
                    <Typography sx={styles.cardTitle}>{ticker}</Typography>
                    <Typography sx={styles.cardSubtitle}>{name}</Typography>
                </Box>
                <Box sx={styles.changeBadge(changePercent)}>
                    {changePercent > 0 && (
                        <Icon
                            path={mdiArrowUp}
                            size={0.6}
                            style={{ marginRight: '4px' }}
                        />
                    )}
                    {changePercent < 0 && (
                        <Icon
                            path={mdiArrowDown}
                            size={0.6}
                            style={{ marginRight: '4px' }}
                        />
                    )}
                    {Math.abs(changePercent).toFixed(percentDecimals)}%
                </Box>
            </Box>
            <Box sx={styles.cardBottom}>
                <Typography sx={styles.price}>{price}</Typography>
                <Icon path={mdiArrowTopRight} size={0.8} color="white" />
            </Box>
        </CardLayout>
    );
};
