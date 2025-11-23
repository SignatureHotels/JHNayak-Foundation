import { DialogActions, Button, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface ModalActionsProps {
  onCancel: () => void;
  onCreate: () => void;
}

const useModalActionsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    dialogActions: {
      backgroundColor: themeColors.black,
      ...commonStyles.paddingX(3),
      ...commonStyles.paddingTop(2),
      ...commonStyles.paddingBottom(3),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexRowGap(1.5),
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
    createButton: {
      backgroundColor: 'transparent',
      color: themeColors.lightBlue,
      border: `1px solid ${themeColors.lightBlue}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      minWidth: '140px',
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
        border: `1px solid ${themeColors.lightBlue}`,
      },
    },
  };
};

const ModalActions = ({ onCancel, onCreate }: ModalActionsProps) => {
  const styles = useModalActionsStyles();

  return (
    <DialogActions sx={styles.dialogActions}>
      <Button onClick={onCancel} sx={styles.cancelButton}>
        Cancel
      </Button>
      <Button onClick={onCreate} sx={styles.createButton} variant="contained">
        Create Portfolio
      </Button>
    </DialogActions>
  );
};

export default ModalActions;
