import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Button,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiInformationOutline } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useNoPortfolioModalStyles } from './NoPortfolioModal.styles';

interface NoPortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onCreatePortfolio: () => void;
}

const NoPortfolioModal = ({
  open,
  onClose,
  onCreatePortfolio,
}: NoPortfolioModalProps) => {
  const styles = useNoPortfolioModalStyles();

  const handleCreate = () => {
    onCreatePortfolio();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <DialogTitle sx={styles.dialogTitle}>
        <Box sx={styles.header}>
          <Typography variant="h5" sx={styles.title}>
            Action Required
          </Typography>
          <IconButton onClick={onClose} sx={styles.closeButton} size="small">
            <Icon path={mdiClose} size={0.8} color={themeColors.textSecondary} />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent sx={styles.dialogContent}>
        <Box sx={styles.iconContainer}>
          <Icon path={mdiInformationOutline} size={2} color={themeColors.lightBlue} />
        </Box>
        <Typography variant="body2" sx={styles.message}>
          You haven't created any portfolios yet. Please create a portfolio first to start adding stocks and managing quantities.
        </Typography>
      </DialogContent>
      <DialogActions sx={styles.dialogActions}>
        <Button onClick={onClose} sx={styles.cancelButton}>
          Dismiss
        </Button>
        <Button
          onClick={handleCreate}
          variant="contained"
          sx={styles.createButton}
        >
          Create Portfolio
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NoPortfolioModal;
