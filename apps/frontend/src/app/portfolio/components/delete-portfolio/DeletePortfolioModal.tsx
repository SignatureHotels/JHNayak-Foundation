import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  DialogActions,
  Button,
  IconButton,
} from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { ComponentIcons } from '../../utils/constants';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useDeletePortfolioModalStyles } from './DeletePortfolioModal.styles';

interface DeletePortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
}

const DeletePortfolioModal = ({
  open,
  onClose,
  onDelete,
}: DeletePortfolioModalProps) => {
  const styles = useDeletePortfolioModalStyles();

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <CardLayout variant="black" sx={styles.dialogPaper}>
        <Box sx={styles.headerContainer}>
          <Typography variant="h4" component="h2" sx={styles.title}>
            Are You Sure?
          </Typography>
          <IconButton onClick={onClose} sx={styles.closeButton} size="small">
            <Icon
              path={ComponentIcons.CLOSE}
              size={1}
              color={themeColors.white}
            />
          </IconButton>
        </Box>
        <DialogContent sx={styles.dialogContent}>
          <Typography variant="body1" component="p" sx={styles.warningText}>
            This will permanently delete your portfolio and all its associated
            data. You won't be able to recover it later.
          </Typography>
        </DialogContent>
        <DialogActions sx={styles.dialogActions}>
          <Button onClick={onClose} sx={styles.cancelButton}>
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            sx={styles.deleteButton}
            startIcon={<Icon path={ComponentIcons.DELETE} size={1} />}
            variant="contained"
          >
            Delete Portfolio
          </Button>
        </DialogActions>
      </CardLayout>
    </Dialog>
  );
};

export default DeletePortfolioModal;
