import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import Icon from '@mdi/react';
import { SectionHeader } from '../../../../components/section-header';
import { DownloadReportProps, ShareOption } from '../../utils/types';
import { ICONS } from '../../utils/constants';
import { DownloadOptionCard } from './';
import { useDownloadStyles } from './Download.styles';

const Download: React.FC<DownloadReportProps> = ({ open, onClose }) => {
  const styles = useDownloadStyles();

  const handlePdfDownload = () => {
    // TODO: Implement PDF download functionality
    onClose();
  };

  const handleExcelDownload = () => {
    // TODO: Implement Excel download functionality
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
            <Icon path={ICONS.close} size={1} color={styles.closeIconColor} />
          </IconButton>
          <Box sx={styles.headerContent}>
            <Icon
              path={ICONS.download}
              size={1.5}
              color={styles.downloadIconColor}
            />
            <Box>
              <SectionHeader title="Download Report" innerHeader />
              <Typography variant="body2" sx={styles.descriptionText}>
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
