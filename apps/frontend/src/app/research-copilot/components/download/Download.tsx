import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  useTheme,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { DownloadReportProps, ShareOption } from '../../utils/types';
import { ICONS } from '../../utils/constants';
import DownloadOptionCard from './DownloadOptionCard';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useDownloadStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    dialog: {
      '& .MuiDialog-paper': {
        ...commonStyles.backgroundColor(themeColors.black),
        ...commonStyles.borderRadius(1),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        minWidth: '500px',
        maxWidth: '600px',
      },
    },
    dialogContent: {
      ...commonStyles.padding(3),
    },
    headerContainer: {
      ...commonStyles.mb(3),
      position: 'relative' as const,
    },
    headerContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      position: 'absolute' as const,
      top: 0,
      right: 0,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
      },
    },
    optionsContainer: {
      ...commonStyles.flexColumnGap(2),
    },
    descriptionText: {
      color: themeColors.white,
      opacity: 0.8,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      ...commonStyles.mt(0.5),
    },
    closeIconColor: themeColors.white,
    downloadIconColor: themeColors.lightBlue,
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
