import { useState } from 'react';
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
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import FormField from './FormField';
import { ComponentIcons } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useNewPortfolioModalStyles } from './NewPortfolioModal.styles';

interface NewPortfolioModalProps {
  open: boolean;
  onClose: () => void;
}

const NewPortfolioModal = ({ open, onClose }: NewPortfolioModalProps) => {
  const [portfolioName, setPortfolioName] = useState('');
  const [selectedStocks, setSelectedStocks] = useState('');
  const styles = useNewPortfolioModalStyles();

  const handleCreate = () => {
    // Handle create portfolio logic
    // Reset form
    setPortfolioName('');
    setSelectedStocks('');
    onClose();
  };

  const handleCancel = () => {
    setPortfolioName('');
    setSelectedStocks('');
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
      <CardLayout variant="black" sx={styles.cardLayout}>
        <DialogTitle sx={styles.dialogTitle}>
          <SectionHeader
            title="Create New Portfolio"
            innerHeader={true}
            rightComponent={
              <IconButton onClick={onClose} sx={styles.closeButton} size="small">
                <Icon
                  path={ComponentIcons.CLOSE}
                  size={1}
                  color={themeColors.white}
                />
              </IconButton>
            }
          />
        </DialogTitle>
        <DialogContent sx={styles.dialogContent}>
          <Typography variant="body2" sx={styles.description}>
            Enter a portfolio name and select the stocks you want to add.
          </Typography>
          <Box sx={styles.formContainer}>
            <FormField
              label="Portfolio Name"
              placeholder="e.g., Tech Growth Portfolio"
              value={portfolioName}
              onChange={setPortfolioName}
            />
            <FormField
              label="Select Stocks"
              placeholder="Search for stocks..."
              value={selectedStocks}
              onChange={setSelectedStocks}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={styles.dialogActions}>
          <Button onClick={handleCancel} sx={styles.cancelButton}>
            Cancel
          </Button>
          <Button onClick={handleCreate} sx={styles.createButton} variant="contained">
            Create Portfolio
          </Button>
        </DialogActions>
      </CardLayout>
    </Dialog>
  );
};

export default NewPortfolioModal;
