import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  useTheme,
  alpha,
  DialogActions,
  Button,
  IconButton,
} from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { ComponentIcons } from '../../utils/constants';
import CardLayout from '../../../../components/card-layout/CardLayout';

interface DeletePortfolioModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
}

const useDeletePortfolioModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  const borderRadius = commonStyles.borderRadius(2).borderRadius;
  const borderColor = `1px solid ${alpha(themeColors.white, 0.1)}`;

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
    },
    dialogPaper: {
      backgroundColor: themeColors.black,
      borderRadius,
      padding: 0,
      overflow: 'hidden',
      border: borderColor,
    },
    dialogContent: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(3),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight,
      ...commonStyles.mb(2),
    },
    warningText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      lineHeight: 1.5,
    },
    dialogActions: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(2),
      ...commonStyles.flexRowGap(1.5),
      justifyContent: 'flex-end' as const,
    },
    cancelButton: {
      backgroundColor: themeColors.secondaryButtonBackground,
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      '&:hover': {
        backgroundColor: themeColors.secondaryButtonBackground,
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
    },
    deleteButton: {
      backgroundColor: themeColors.red,
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      minWidth: '160px',
      ...commonStyles.flexRowGap(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.red, 0.8),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    headerContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingY(2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
  };
};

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
          <Typography sx={styles.title}>Are You Sure?</Typography>
          <IconButton onClick={onClose} sx={styles.closeButton} size="small">
            <Icon
              path={ComponentIcons.CLOSE}
              size={1}
              color={themeColors.white}
            />
          </IconButton>
        </Box>
        <DialogContent sx={styles.dialogContent}>
          <Typography sx={styles.warningText}>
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
