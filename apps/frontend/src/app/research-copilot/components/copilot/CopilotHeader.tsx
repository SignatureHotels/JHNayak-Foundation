import { useState, lazy, Suspense } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { LoadingFallbackComponents } from '../../../../components';
import { ICONS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

// Lazy load modals
const ShareReport = lazy(() => import('../share-report/ShareReport'));
const Download = lazy(() => import('../download/Download'));

const useCopilotHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
    },
    rightComponentStack: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    shareText: {
      color: themeColors.white,
      cursor: 'pointer',
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    downloadButton: {
      ...commonStyles.backgroundColor(themeColors.white),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
        opacity: 0.9,
      },
    },
    promptHeaderContainer: {
      position: 'relative' as const,
      ...commonStyles.mt(2),
      ...commonStyles.mb(1),
    },
    promptTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight || 500,
    },
    iconButtonsStack: {
      ...commonStyles.flexRowGap(1),
      position: 'absolute' as const,
      right: 0,
      top: 0,
    },
    iconButton: {
      color: themeColors.white,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
      },
    },
    iconColor: themeColors.white,
    downloadIconColor: themeColors.lightBlue,
  };
};

const CopilotHeader = () => {
  const styles = useCopilotHeaderStyles();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const rightComponent = (
    <Stack direction="row" sx={styles.rightComponentStack}>
      <Typography
        variant="body2"
        sx={styles.shareText}
        onClick={() => setShareModalOpen(true)}
      >
        Share Report
      </Typography>
      <Button
        variant="contained"
        sx={styles.downloadButton}
        onClick={() => setDownloadModalOpen(true)}
      >
        Download Report
      </Button>
    </Stack>
  );

  return (
    <>
      <Box sx={styles.container}>
        <SectionHeader
          title="Research Copilot"
          rightComponent={rightComponent}
          innerHeader
        />
        <Box sx={styles.promptHeaderContainer}>
          <Typography variant="body1" sx={styles.promptTitle}>
            Enter Your Prompt
          </Typography>
          <Stack direction="row" sx={styles.iconButtonsStack}>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon path={ICONS.zoomIn} size={1} color={styles.iconColor} />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon path={ICONS.zoomOut} size={1} color={styles.iconColor} />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon
                path={ICONS.fitToScreen}
                size={1}
                color={styles.iconColor}
              />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon
                path={ICONS.fullscreen}
                size={1}
                color={styles.iconColor}
              />
            </IconButton>
          </Stack>
        </Box>
      </Box>
      {shareModalOpen && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <ShareReport
            open={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
          />
        </Suspense>
      )}
      {downloadModalOpen && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <Download
            open={downloadModalOpen}
            onClose={() => setDownloadModalOpen(false)}
          />
        </Suspense>
      )}
    </>
  );
};

export default CopilotHeader;
