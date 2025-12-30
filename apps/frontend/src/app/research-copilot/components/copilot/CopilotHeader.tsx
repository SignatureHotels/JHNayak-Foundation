import { useState, lazy, Suspense } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Stack,
} from '@mui/material';
import Icon from '@mdi/react';
import { SectionHeader } from '../../../../components/section-header';
import { LoadingFallbackComponents } from '../../../../components';
import { ICONS } from '../../utils/constants';
import { useCopilotHeaderStyles } from './Copilot.styles';

// Lazy load modals
const ShareReport = lazy(() => import('../share-report/ShareReport'));
const Download = lazy(() => import('../download/Download'));


import { ChatMessage, CompanyExecutiveSummary, StockInsightsAiSummaryJSON } from '@ef-workspace/shared-utility';

interface CopilotHeaderProps {
  onExpand?: () => void;
  isExpanded?: boolean;
  onDownload?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;

  messages: ChatMessage[];
  executiveSummary?: CompanyExecutiveSummary | StockInsightsAiSummaryJSON;
  stockId?: number;
  mode?: 'global' | 'stock';
}

const CopilotHeader = ({ onExpand, isExpanded, onDownload, onZoomIn, onZoomOut, messages, executiveSummary, stockId, mode }: CopilotHeaderProps) => {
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
        onClick={onDownload || (() => setDownloadModalOpen(true))}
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
            <IconButton size="small" sx={styles.iconButton} onClick={onZoomIn}>
              <Icon path={ICONS.zoomIn} size={1} color={styles.iconColor} />
            </IconButton>
            <IconButton size="small" sx={styles.iconButton} onClick={onZoomOut}>
              <Icon path={ICONS.zoomOut} size={1} color={styles.iconColor} />
            </IconButton>
            {/* <IconButton size="small" sx={styles.iconButton}>
              <Icon
                path={ICONS.fitToScreen}
                size={1}
                color={styles.iconColor}
              />
            </IconButton> */}
            <IconButton
              size="small"
              sx={styles.iconButton}
              onClick={onExpand}
            >
              <Icon
                path={isExpanded ? ICONS.fullscreenExit : ICONS.fullscreen}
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
            messages={messages}
            executiveSummary={executiveSummary}
            stockId={stockId}
            mode={mode}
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
