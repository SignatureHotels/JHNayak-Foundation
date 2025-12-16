import { Dialog, DialogContent, Slide } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React, { forwardRef } from 'react';
import Copilot from './Copilot';
import { ChatMessage, ChatResponse } from '@ef-workspace/shared-utility';
import { UseMutateFunction } from '@tanstack/react-query';
import { useTheme } from '@mui/material';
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

interface CopilotModalProps {
    open: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    sendMessage: UseMutateFunction<ChatResponse, Error, string, unknown>;
    isLoading: boolean;
    onDownload: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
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
}: CopilotModalProps) => {
    const theme = useTheme();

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
            <DialogContent sx={{ padding: 0, height: '100%', boxSizing: 'border-box' }}>
                <CardLayout
                    height="100%"
                    sx={{ display: 'flex', flexDirection: 'column' }}
                >
                    <Copilot
                        mode="global"
                        messages={messages}
                        sendMessage={sendMessage}
                        isLoading={isLoading}
                        onExpand={onClose} // "Fullscreen" button acts as Close
                        isExpanded={true}  // Show "Exit Fullscreen" icon
                        onDownload={onDownload}
                        onZoomIn={onZoomIn}
                        onZoomOut={onZoomOut}
                        flexHeight={true} // Enable 100% height
                    />
                </CardLayout>
            </DialogContent>
        </Dialog>
    );
};

export default CopilotModal;
