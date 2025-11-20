import { useState, lazy, Suspense } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Stack,
  useTheme,
  CircularProgress,
} from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { ICONS } from '../../utils/constants';

// Lazy load modals
const ShareReport = lazy(() => import('../share-report/ShareReport'));
const Download = lazy(() => import('../download/Download'));

const useCopilotHeaderStyles = () => {
  const theme = useTheme();
  return {
    container: {
      backgroundColor: themeColors.black,
      padding: theme.spacing(2),
      borderRadius: '8px',
    },
    iconButton: {
      color: themeColors.white,
      '&:hover': {
        backgroundColor: themeColors.black,
      },
    },
  };
};

const CopilotHeader = () => {
  const styles = useCopilotHeaderStyles();
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [downloadModalOpen, setDownloadModalOpen] = useState(false);

  const rightComponent = (
    <Stack direction="row" alignItems="center" spacing={2}>
      <Typography
        variant="body2"
        sx={{ color: themeColors.white, cursor: 'pointer' }}
        onClick={() => setShareModalOpen(true)}
      >
        Share Report
      </Typography>
      <Button
        variant="contained"
        sx={{
          backgroundColor: themeColors.white,
          color: themeColors.textSecondary,
          textTransform: 'none',
          '&:hover': {
            backgroundColor: themeColors.black,
            opacity: 0.9,
          },
        }}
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
        <Box position="relative" marginTop={2} marginBottom={1}>
          <Typography
            variant="body1"
            sx={{ color: themeColors.white, fontSize: '16px', fontWeight: 500 }}
          >
            Enter Your Prompt
          </Typography>
          <Stack
            direction="row"
            spacing={1}
            sx={{ position: 'absolute', right: 0, top: 0 }}
          >
            <IconButton size="small" sx={styles.iconButton}>
              <Icon path={ICONS.zoomIn} size={1} color={themeColors.white} />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon path={ICONS.zoomOut} size={1} color={themeColors.white} />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon
                path={ICONS.fitToScreen}
                size={1}
                color={themeColors.white}
              />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton}>
              <Icon
                path={ICONS.fullscreen}
                size={1}
                color={themeColors.white}
              />
            </IconButton>
          </Stack>
        </Box>
      </Box>
      {shareModalOpen && (
        <Suspense
          fallback={
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
            </Box>
          }
        >
          <ShareReport
            open={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
          />
        </Suspense>
      )}
      {downloadModalOpen && (
        <Suspense
          fallback={
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
            </Box>
          }
        >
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
