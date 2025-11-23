import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import Icon from '@mdi/react';
import { SectionHeader } from '../../../../components/section-header';
import { ShareReportProps, ShareOption } from '../../utils/types';
import { ICONS } from '../../utils/constants';
import ShareOptionCard from './ShareOptionCard';
import { useShareReportStyles } from './ShareReport.styles';

const ShareReport: React.FC<ShareReportProps> = ({ open, onClose }) => {
  const styles = useShareReportStyles();

  const handleCopyLink = () => {
    const reportLink = window.location.href;
    navigator.clipboard.writeText(reportLink).then(() => {
      console.log('Link copied to clipboard');
      onClose();
    });
  };

  const handleEmailShare = () => {
    console.log('Email share clicked');
    onClose();
  };

  const shareOptions: ShareOption[] = [
    {
      id: 'copy-link',
      title: 'Copy Link',
      description: 'Share via link',
      icon: ICONS.link,
      onClick: handleCopyLink,
    },
    {
      id: 'email',
      title: 'Email',
      description: 'Send via email',
      icon: ICONS.email,
      onClick: handleEmailShare,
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
            <Icon path={ICONS.share} size={1.5} color={styles.shareIconColor} />
            <Box>
              <SectionHeader title="Share Report" innerHeader />
              <Typography variant="body2" sx={styles.descriptionText}>
                Choose how you'd like to share this report
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={styles.optionsContainer}>
          {shareOptions.map((option) => (
            <ShareOptionCard key={option.id} option={option} />
          ))}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ShareReport;
