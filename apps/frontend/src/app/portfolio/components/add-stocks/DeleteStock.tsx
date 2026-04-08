import {
    Modal,
    Box,
    Typography,
    Button,
    useTheme,
} from '@mui/material';
import { useAddStocksStyles } from './AddStocks.style';

interface DeleteStockProps {
    open: boolean;
    onClose: () => void;
    onDelete: () => void;
    isLoading?: boolean;
    stockTicker?: string;
    portfolioName?: string;
}

const DeleteStock = ({ open, onClose, onDelete, isLoading, stockTicker, portfolioName }: DeleteStockProps) => {
    const theme = useTheme();
    const styles = useAddStocksStyles(theme);

    return (
        <Modal open={open} onClose={onClose} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box sx={{ ...styles.modalPaper, maxWidth: 400 }}>
                <Box sx={{ ...styles.modalHeader, borderBottom: 'none' }}>
                    <Typography sx={styles.modalTitle}>Delete Stock</Typography>
                </Box>

                <Box sx={styles.modalContent}>
                    <Typography sx={{ fontSize: '1.25rem', fontWeight: 'bold', mb: 2 }}>
                        Are you sure?
                    </Typography>
                    <Typography sx={styles.sectionSubtitle}>
                        You want to remove the stock {stockTicker ? <strong>{stockTicker}</strong> : ''} system-wide. This will remove it from all portfolios for all users. Once removed, it will need to be added manually to the stock list again.
                    </Typography>
                </Box>

                <Box sx={{ ...styles.modalFooter, borderTop: 'none', justifyContent: 'flex-end', gap: 2, pb: 3 }}>
                    <Button
                        onClick={onClose}
                        variant="contained"
                        color="fairButton"
                        size="small"
                        sx={{ px: 3, py: 1 }}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onDelete}
                        variant="contained"
                        disabled={isLoading}
                        sx={{
                            backgroundColor: isLoading ? 'rgba(255, 82, 82, 0.05)' : 'rgba(255, 82, 82, 0.1)',
                            color: '#FF5252',
                            px: 3,
                            py: 1,
                            '&:hover': {
                                backgroundColor: 'rgba(255, 82, 82, 0.2)',
                            },
                            '&.Mui-disabled': {
                                color: 'rgba(255, 82, 82, 0.5)',
                            }
                        }}
                        size="small"
                    >
                        {isLoading ? 'Removing...' : 'Remove'}
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default DeleteStock;
