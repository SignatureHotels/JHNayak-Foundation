import { Box, Button, Stack, Typography, CircularProgress } from '@mui/material';
import { useHorizontalNavStyles } from './HorizontalNav.styles';
import Icon from '@mdi/react';
import { mdiPencilOutline } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';

interface HorizontalNavProps {
    mode: 'market' | 'portfolio';
    items: any[];
    selectedId: string | number | null;
    onSelect: (id: string | number) => void;
    onEdit?: (id: number) => void;
    isLoading?: boolean;
}

const HorizontalNav = ({ mode, items, selectedId, onSelect, onEdit, isLoading }: HorizontalNavProps) => {
    const styles = useHorizontalNavStyles();

    return (
        <Box sx={styles.root}>
            <Stack direction="row" spacing={2} sx={styles.stack}>
                {isLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', py: 1 }}>
                        <CircularProgress size={20} sx={{ color: themeColors.lightBlue, mr: 1 }} />
                        <Typography variant="body2" sx={{ color: themeColors.textSecondary }}>
                            {mode === 'portfolio'
                                ? 'Loading portfolios...'
                                : 'Loading markets...'}
                        </Typography>
                    </Box>
                ) : (
                    items.map((item: any) => {
                    const isString = typeof item === 'string';
                    let label = isString ? item : item.portfolio_name;
                    let id = isString ? item : item.portfolio_id;

                    // Handle market objects { name, display_name }
                    if (!isString && item.display_name) {
                        label = item.display_name;
                        id = item.name;
                    }

                    // Portfolio tabs use numeric ids; market tabs use strings (e.g. "Global").
                    // Number("Global") is NaN — must fall back to string equality for markets.
                    const bothNumeric =
                        selectedId != null &&
                        id != null &&
                        Number.isFinite(Number(selectedId)) &&
                        Number.isFinite(Number(id));
                    const isSelected =
                        selectedId != null &&
                        id != null &&
                        (bothNumeric
                            ? Number(selectedId) === Number(id)
                            : String(selectedId) === String(id));

                    return (
                        <Button
                            key={id}
                            onClick={() => onSelect(id)}
                            sx={styles.navButton(isSelected)}
                            variant="text"
                        >
                            <Typography variant="body1" sx={styles.label(isSelected)}>
                                {label}
                                {mode === 'portfolio' && (
                                    <Box
                                        component="span"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit?.(id as number);
                                        }}
                                        sx={{
                                            ml: 1,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            '&:hover': {
                                                opacity: 0.8,
                                            },
                                        }}
                                    >
                                        <Icon path={mdiPencilOutline} size={0.7} color={themeColors.textSecondary} />
                                    </Box>
                                )}
                            </Typography>
                        </Button>
                    );
                })
                )}
            </Stack>
        </Box>
    );
};

export default HorizontalNav;
