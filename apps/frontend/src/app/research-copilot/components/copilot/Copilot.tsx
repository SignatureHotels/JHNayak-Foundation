import { Stack } from '@mui/material';
import { CopilotHeader, CopilotChatArea, CopilotInput } from './';
import { useCopilotStyles } from './Copilot.styles';
import { ChatMode } from '../../../../api-hooks/research-copilot/useResearchCopilotChat';
import { ChatMessage, ChatResponse, CompanyExecutiveSummary } from '@ef-workspace/shared-utility';
import { UseMutateFunction } from '@tanstack/react-query';

interface CopilotProps {
  mode?: ChatMode;
  stockId?: number;
  messages: ChatMessage[];
  isLoading: boolean;
  sendMessage: UseMutateFunction<ChatResponse, Error, string, unknown>;
  onExpand?: () => void;
  isExpanded?: boolean;
  onDownload?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  flexHeight?: boolean;
  executiveSummary?: CompanyExecutiveSummary;
}

const Copilot = ({
  mode = 'global',
  stockId,
  messages,
  isLoading,
  sendMessage,
  onExpand,
  isExpanded,
  onDownload,
  onZoomIn,
  onZoomOut,
  flexHeight = false,
  executiveSummary,
}: CopilotProps) => {
  const styles = useCopilotStyles(flexHeight);

  return (
    <Stack direction="column" sx={styles.container}>
      <CopilotHeader
        onExpand={onExpand}
        isExpanded={isExpanded}
        onDownload={onDownload}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        messages={messages}
        executiveSummary={executiveSummary}
        stockId={stockId}
        mode={mode}
      />
      <CopilotChatArea
        messages={messages}
        isLoading={isLoading}
        mode={mode}
        stockId={stockId}
        onSend={sendMessage}
      />
      <CopilotInput onSend={sendMessage} isLoading={isLoading} />
    </Stack>
  );
};

export default Copilot;
