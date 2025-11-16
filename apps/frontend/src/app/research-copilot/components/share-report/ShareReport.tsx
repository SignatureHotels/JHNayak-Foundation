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
import { ShareReportProps, ShareOption } from '../../utils/types';
import { ICONS } from '../../utils/constants';
import ShareOptionCard from './ShareOptionCard';

const useShareReportStyles = () => {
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
            <Icon path={ICONS.close} size={1} color={themeColors.white} />
          </IconButton>
          <Box sx={styles.headerContent}>
            <Icon path={ICONS.share} size={1.5} color={themeColors.lightBlue} />
            <Box>
              <SectionHeader title="Share Report" innerHeader />
              <Typography
                variant="body2"
                sx={{
                  color: themeColors.white,
                  opacity: 0.8,
                  marginTop: 0.5,
                }}
              >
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
