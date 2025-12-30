import React, { useState } from 'react';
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
import { ShareOptionCard } from './';
import { useShareReportStyles } from './ShareReport.styles';
import ShareEmailModal from '../download/ShareEmailModal';

const ShareReport: React.FC<ShareReportProps> = ({ open, onClose, messages, executiveSummary, stockId, mode }) => {
  const styles = useShareReportStyles();
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    const reportLink = window.location.href;
    navigator.clipboard.writeText(reportLink).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        onClose();
      }, 2000);
    });
  };

  const handleEmailShare = () => {
    setIsEmailModalOpen(true);
  };

  const shareOptions: ShareOption[] = [
    {
      id: 'copy-link',
      title: copied ? 'Link Copied!' : 'Copy Link',
      description: copied ? 'Link added to clipboard' : 'Share via link',
      icon: copied ? ICONS.check : ICONS.link,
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
      <ShareEmailModal
        open={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        messages={messages}
        executiveSummary={executiveSummary}
        stockId={stockId}
        mode={mode}
        onSuccess={() => {
          setIsEmailModalOpen(false); // Close modal first
          onClose(); // Then close parent
        }}
      />
    </Dialog>
  );
};

export default ShareReport;
