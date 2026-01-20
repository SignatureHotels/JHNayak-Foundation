import { useState } from 'react';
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


import { ChatMessage, CompanyExecutiveSummary, StockInsightsAiSummaryJSON } from '@ef-workspace/shared-utility';

import { mdiClose } from '@mdi/js';
import { Popover } from '@mui/material';
import CopilotHistorySidebar, { SidebarHistoryItem } from './CopilotHistorySidebar';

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

  // History Props for dropdown
  history?: SidebarHistoryItem[];
  onSelectHistory?: (item: SidebarHistoryItem) => void;
  onNewChat?: () => void;
  sessionId?: string;

  // New refinement props
  showHistoryButton?: boolean;
  isModal?: boolean;
}

const CopilotHeader = ({
  onExpand,
  isExpanded,
  onDownload,
  onZoomIn,
  onZoomOut,
  messages,
  executiveSummary,
  stockId,
  mode,
  history = [],
  onSelectHistory,
  onNewChat,
  sessionId,
  showHistoryButton = true,
  isModal = false,
}: CopilotHeaderProps) => {
  const styles = useCopilotHeaderStyles();
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

  const handleOpenHistory = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseHistory = () => {
    setAnchorEl(null);
  };

  const isHistoryOpen = Boolean(anchorEl);

  const expandIcon = isModal ? mdiClose : (isExpanded ? ICONS.fullscreenExit : ICONS.fullscreen);

  return (
    <Box sx={styles.container}>
      {isModal ? (
        <Box sx={{ ...styles.promptHeaderContainer, position: 'relative' }}>
          <Typography variant="h6" sx={styles.modalTitle}>
            {mode === 'global' ? 'Portfolio Copilot' : 'Research Copilot'}
          </Typography>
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
            <IconButton
              size="small"
              sx={styles.iconButton}
              onClick={onExpand}
            >
              <Icon path={expandIcon} size={1} color={styles.iconColor} />
            </IconButton>
          </Stack>
        </Box>
      ) : (
        <>
          <SectionHeader
            title={mode === 'global' ? 'Portfolio Copilot' : 'Research Copilot'}
            innerHeader
            rightComponent={
              showHistoryButton && (
                <Stack direction="row" sx={styles.rightComponentStack}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleOpenHistory}
                    sx={styles.historyButton}
                  >
                    Chat History
                  </Button>
                  <Popover
                    open={isHistoryOpen}
                    anchorEl={anchorEl}
                    onClose={handleCloseHistory}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                    PaperProps={{
                      sx: styles.popoverPaper
                    }}
                  >
                    <Box sx={styles.popoverContent}>
                      <CopilotHistorySidebar
                        history={history}
                        onSelect={(item) => {
                          onSelectHistory?.(item);
                          handleCloseHistory();
                        }}
                        onNewChat={() => {
                          onNewChat?.();
                          handleCloseHistory();
                        }}
                        currentId={sessionId}
                      />
                    </Box>
                  </Popover>
                </Stack>
              )
            }
          />
          <Box sx={{ ...styles.promptHeaderContainer, justifyContent: 'flex-start' }}>
            <Typography variant="body1" sx={{ ...styles.promptTitle, textAlign: 'left' }}>
              Enter Your Prompt
            </Typography>
            <Stack direction="row" sx={styles.iconButtonsStack}>
              <IconButton size="small" sx={styles.iconButton} onClick={onZoomIn}>
                <Icon path={ICONS.zoomIn} size={1} color={styles.iconColor} />
              </IconButton>
              <IconButton size="small" sx={styles.iconButton} onClick={onZoomOut}>
                <Icon path={ICONS.zoomOut} size={1} color={styles.iconColor} />
              </IconButton>
              <IconButton
                size="small"
                sx={styles.iconButton}
                onClick={onExpand}
              >
                <Icon
                  path={expandIcon}
                  size={1}
                  color={styles.iconColor}
                />
              </IconButton>
            </Stack>
          </Box>
        </>
      )}
    </Box>
  );
};

export default CopilotHeader;
