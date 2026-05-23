import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import { useProfileSettingsStyles } from './ProfileSettings.styles';

interface DeletePortfolioProps {
    open: boolean;
    onClose: () => void;
    onDelete: () => void;
    portfolioName?: string;
    loading?: boolean;
}

const DeletePortfolio = ({ open, onClose, onDelete, portfolioName, loading }: DeletePortfolioProps) => {
    const styles = useProfileSettingsStyles();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            PaperProps={{ sx: styles.dialogPaper }}
        >
            <DialogTitle sx={styles.dialogTitle}>Delete Portfolio</DialogTitle>
            <DialogContent sx={{ padding: 0 }}>
                <DialogContentText sx={styles.dialogContentText}>
                    Are you sure you want to delete the portfolio <strong>{portfolioName || 'this portfolio'}</strong>?
                    This action will remove all stocks within this portfolio and cannot be undone.
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={styles.dialogActions}>
                <Button variant="outlined" onClick={onClose} sx={styles.cancelButton}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={onDelete}
                    disabled={loading}
                    sx={styles.confirmButton}
                    type="button"
                >
                    {loading ? 'Deleting...' : 'Delete'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DeletePortfolio;
