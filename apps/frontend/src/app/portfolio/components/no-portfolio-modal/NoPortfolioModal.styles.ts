import { themeColors } from '../../../../theme/palette';

export const useNoPortfolioModalStyles = () => ({
  dialog: {
    '& .MuiDialog-container': {
      alignItems: 'center',
    },
  },
  dialogPaper: {
    backgroundColor: themeColors.grey2,
    borderRadius: '0.75rem',
    padding: '1rem',
    border: `0.0625rem solid ${themeColors.grey3}`,
    boxShadow: '0 0.25rem 1.25rem rgba(0, 0, 0, 0.5)',
  },
  dialogTitle: {
    padding: '0 0 1rem 0',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: themeColors.white,
    // Relying on variant="h5" in the component
  },
  closeButton: {
    color: themeColors.textSecondary,
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
  },
  dialogContent: {
    padding: '1rem 0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
  },
  iconContainer: {
    marginBottom: '1rem',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '4rem',
    height: '4rem',
    borderRadius: '50%',
    backgroundColor: 'rgba(0, 161, 224, 0.1)',
  },
  message: {
    color: themeColors.textSecondary,
    lineHeight: '1.6',
    maxWidth: '17.5rem',
    // Relying on variant="body2" in the component
  },
  dialogActions: {
    padding: '1rem 0 0 0',
    justifyContent: 'center',
    gap: '0.75rem',
  },
  cancelButton: {
    color: themeColors.textSecondary,
    textTransform: 'none',
    padding: '0.375rem 1rem',
    '&:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
  },
  createButton: {
    backgroundColor: themeColors.lightBlue,
    color: themeColors.white,
    textTransform: 'none',
    padding: '0.375rem 1.25rem',
    borderRadius: '0.375rem',
    '&:hover': {
      backgroundColor: '#0087bd',
    },
  },
});
