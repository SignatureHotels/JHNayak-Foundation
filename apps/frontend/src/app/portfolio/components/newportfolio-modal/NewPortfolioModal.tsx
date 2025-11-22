import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  useTheme,
  alpha,
} from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import ModalHeader from './ModalHeader';
import FormField from './FormField';
import ModalActions from './ModalActions';

interface NewPortfolioModalProps {
  open: boolean;
  onClose: () => void;
}

const useNewPortfolioModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
    },
    dialogPaper: {
      backgroundColor: themeColors.black,
      borderRadius: theme.spacing(2),
      padding: 0,
    },
    dialogContent: {
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(3),
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      ...commonStyles.mb(3),
    },
    formContainer: {
      ...commonStyles.flexColumnGap(2.5),
    },
  };
};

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
      <ModalHeader title="Create New Portfolio" onClose={onClose} />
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
      <ModalActions onCancel={handleCancel} onCreate={handleCreate} />
    </Dialog>
  );
};

export default NewPortfolioModal;
