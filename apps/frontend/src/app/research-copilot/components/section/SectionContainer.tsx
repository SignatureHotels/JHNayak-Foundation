import { Box } from '@mui/material';
import { ResearchSummary } from '../research-summary';
import { Copilot } from '../copilot';
import { useSectionContainerStyles } from './SectionContainer.styles';

interface SectionContainerProps {
  mode: 'global' | 'stock';
  stockId: number;
  executiveSummary?: any;
  onExpand?: (panel: 'summary' | 'copilot') => void;
  isExpanded?: boolean;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  messages?: any[];
  onDownload?: () => void;
  // Copilot specific
  isLoading?: boolean;
  sendMessage?: (content: string) => void;
  sessionId?: string;
  onLoadConversation?: (messages: any[], sessionId: string) => void;
  onNewChat?: () => void;
  refetchHistory?: () => void;
  refreshSession?: () => void;
}

const SectionContainer = ({
  mode,
  stockId,
  executiveSummary,
  onExpand,
  isExpanded,
  onZoomIn,
  onZoomOut,
  messages = [],
  onDownload,
  isLoading,
  sendMessage,
  sessionId,
  onLoadConversation,
  onNewChat,
  refetchHistory,
  refreshSession
}: SectionContainerProps) => {
  const styles = useSectionContainerStyles();
  return (
    <Box sx={styles.root}>
      <Box sx={styles.leftContainer}>
        <ResearchSummary
          mode={mode}
          stockId={stockId}
          executiveSummary={executiveSummary}
          onExpand={() => onExpand?.('summary')}
          isExpanded={isExpanded}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          messages={messages}
          onDownload={onDownload}
        />
      </Box>
      <Box sx={styles.rightContainer}>
        <Copilot
          mode={mode}
          stockId={mode === 'stock' ? stockId : undefined}
          messages={messages}
          sendMessage={sendMessage || (() => { })}
          isLoading={isLoading || false}
          onExpand={() => onExpand?.('copilot')}
          isExpanded={false}
          executiveSummary={executiveSummary}
          onZoomIn={onZoomIn}
          onZoomOut={onZoomOut}
          sessionId={sessionId}
          onLoadConversation={onLoadConversation || (() => { })}
          onNewChat={onNewChat || (() => { })}
          refetchHistory={refetchHistory || (() => { })}
          refreshSession={refreshSession || (() => { })}
        />
      </Box>
    </Box>
  );
};

export default SectionContainer;
