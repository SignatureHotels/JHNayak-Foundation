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
import { ShareReportProps, ShareOption } from '../../utils/types';
import { ICONS } from '../../utils/constants';
import ShareOptionCard from './ShareOptionCard';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useShareReportStyles = () => {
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
    shareIconColor: themeColors.lightBlue,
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
