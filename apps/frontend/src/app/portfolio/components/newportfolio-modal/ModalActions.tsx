import { DialogActions, Button, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface ModalActionsProps {
  onCancel: () => void;
  onCreate: () => void;
}

const useModalActionsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialogActions: {
      ...commonStyles.paddingX(3),
      paddingTop: theme.spacing(2),
      paddingBottom: theme.spacing(3),
      borderTop: `1px solid rgba(255, 255, 255, 0.1)`,
      ...commonStyles.flexRowGap(1.5),
    },
    cancelButton: {
      backgroundColor: themeColors.grey1,
      color: '#FFFFFF',
      borderRadius: theme.spacing(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      '&:hover': {
        backgroundColor: themeColors.grey1,
        opacity: 0.9,
      },
    },
    createButton: {
      backgroundColor: '#2DCAFF',
      color: '#FFFFFF',
      borderRadius: theme.spacing(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      minWidth: '140px',
      '&:hover': {
        backgroundColor: '#2DCAFF',
        opacity: 0.9,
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
