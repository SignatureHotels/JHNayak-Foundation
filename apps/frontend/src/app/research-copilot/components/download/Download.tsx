import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  useTheme,
} from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { DownloadReportProps, ShareOption } from '../../utils/types';
import { ICONS } from '../../utils/constants';
import DownloadOptionCard from './DownloadOptionCard';

const useDownloadStyles = () => {
  const theme = useTheme();
  return {
    dialog: {
      '& .MuiDialog-paper': {
        backgroundColor: themeColors.black,
        borderRadius: '8px',
        border: `1px solid ${themeColors.grey3}`,
        minWidth: '500px',
        maxWidth: '600px',
      },
    },
    dialogContent: {
      padding: theme.spacing(3),
    },
    headerContainer: {
      marginBottom: theme.spacing(3),
      position: 'relative',
    },
    headerContent: {
      display: 'flex',
      gap: theme.spacing(2),
      alignItems: 'center',
    },
    closeButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      position: 'absolute',
      top: 0,
      right: 0,
      '&:hover': {
        backgroundColor: themeColors.black,
      },
    },
    optionsContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(2),
    },
  };
};

const Download: React.FC<DownloadReportProps> = ({ open, onClose }) => {
  const styles = useDownloadStyles();

  const handlePdfDownload = () => {
    console.log('PDF download clicked');
    onClose();
  };

  const handleExcelDownload = () => {
    console.log('Excel download clicked');
    onClose();
  };

  const downloadOptions: ShareOption[] = [
    {
      id: 'pdf',
      title: 'PDF Document',
      description: 'Portable format',
      icon: ICONS.pdf,
      onClick: handlePdfDownload,
    },
    {
      id: 'excel',
      title: 'Excel Spreadsheet',
      description: 'Editable format',
      icon: ICONS.excel,
      onClick: handleExcelDownload,
    },
  ];

  return (
    <Dialog open={open} onClose={onClose} sx={styles.dialog}>
      <DialogContent sx={styles.dialogContent}>
        <Box sx={styles.headerContainer}>
          <IconButton size="small" onClick={onClose} sx={styles.closeButton}>
            <Icon path={ICONS.close} size={1} color={themeColors.white} />
          </IconButton>
          <Box sx={styles.headerContent}>
            <Icon
              path={ICONS.download}
              size={1.5}
              color={themeColors.lightBlue}
            />
            <Box>
              <SectionHeader title="Download Report" innerHeader />
              <Typography
                variant="body2"
                sx={{
                  color: themeColors.white,
                  opacity: 0.8,
                  marginTop: 0.5,
                }}
              >
                Select your preferred file format
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={styles.optionsContainer}>
          {downloadOptions.map((option) => (
            <DownloadOptionCard key={option.id} option={option} />
          ))}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default Download;
