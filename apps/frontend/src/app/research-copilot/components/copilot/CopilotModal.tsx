import { Dialog, DialogContent, Slide } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React, { forwardRef } from 'react';
import Copilot from './Copilot';
import { UseMutateFunction } from '@tanstack/react-query';
import CardLayout from '../../../../components/card-layout/CardLayout';

// Transition for the Dialog
const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

import { ChatMessage, ChatResponse, CompanyExecutiveSummary, StockInsightsAiSummaryJSON } from '@ef-workspace/shared-utility';

interface CopilotModalProps {
    open: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    sendMessage: UseMutateFunction<ChatResponse, Error, string, unknown>;
    isLoading: boolean;
    onDownload: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    zoomLevel?: number;
    executiveSummary?: CompanyExecutiveSummary | StockInsightsAiSummaryJSON;
    stockId?: number;
    mode?: 'global' | 'stock';
    sessionId?: string;
    onLoadConversation?: (messages: ChatMessage[], sessionId: string) => void;
    onNewChat?: () => void;
    refetchHistory?: () => void;
    refreshSession?: () => void;
}

const CopilotModal = ({
    open,
    onClose,
    messages,
    sendMessage,
    isLoading,
    onDownload,
    onZoomIn,
    onZoomOut,
    zoomLevel = 100,
    executiveSummary,
    stockId,
    mode = 'global',
    sessionId,
    onLoadConversation,
    onNewChat,
    refetchHistory,
    refreshSession
}: CopilotModalProps) => {

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xl" // Reduced width from edge-to-edge fullScreen
            TransitionComponent={Transition}
            PaperProps={{
                sx: {
                    backgroundColor: 'transparent',
                    backgroundImage: 'none',
                    boxShadow: 'none',
                    height: '85vh', // Fixed height for the modal window
                    maxHeight: '85vh',
                },
            }}
        >
            <DialogContent sx={{ padding: 0, height: '100%', boxSizing: 'border-box', fontSize: `${zoomLevel}%` }}>
                <CardLayout
                    height="100%"
                    sx={{ display: 'flex', flexDirection: 'column' }}
                >
                    <Copilot
                        mode={mode}
                        stockId={stockId}
                        messages={messages}
                        sendMessage={sendMessage}
                        isLoading={isLoading}
                        onExpand={onClose} // "Fullscreen" button acts as Close
                        isExpanded={true}  // Show "Exit Fullscreen" icon
                        onDownload={onDownload}
                        onZoomIn={onZoomIn}
                        onZoomOut={onZoomOut}
                        flexHeight={true} // Enable 100% height
                        executiveSummary={executiveSummary}
                        sidebarMode="fixed"
                        sidebarPosition="left"
                        sessionId={sessionId}
                        onLoadConversation={onLoadConversation}
                        isModal={true}
                        refetchHistory={refetchHistory}
                        onNewChat={onNewChat}
                        refreshSession={refreshSession}
                    />
                </CardLayout>
            </DialogContent>
        </Dialog>
    );
};

export default CopilotModal;
